// Lava Letters, the rules and nothing but the rules: a rack of ten letters, a volcano whose lava
// climbs every second, and 75 seconds of spelling to hold it down. Pure state and moves — render.js
// draws what is here, input.js calls the moves, and shots.js stages finished positions from them.

import { WORDS, THEME_NAMES, isWord, isThemeWord } from './words.js';
import { drawLetter, shuffle } from './random.js';

export const ROUND_SECONDS = 75;
export const RACK_SIZE = 10;
export const MIN_WORD_LENGTH = 3;
export const START_LAVA = 35;
/** A guessed word that is not in the list costs this much extra lava, on top of losing the streak. */
export const BAD_GUESS_LAVA = 3;

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export class LavaLettersGame {
  constructor(rng) {
    this.rng = rng;
    this.screen = SCREEN_HOWTO;
    this.resetRound();
  }

  /** Back to a fresh round: new theme, new rack, lava low, streak cold, no words played yet. */
  resetRound() {
    this.theme = THEME_NAMES[Math.floor(this.rng() * THEME_NAMES.length)];
    this.rack = this.dealRack();
    this.picked = [];
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.lava = START_LAVA;
    this.elapsed = 0;
    this.over = false;
    this.won = false;
    this.wordsPlayed = [];
    this.bestWord = null;
    this.feedback = { text: 'Spell a word to cool the lava!', kind: 'info' };
  }

  /**
   * A rack that can always be played: the letters of one real word of six to eight letters,
   * topped up from the tile bag to ten, so at least one good word is hiding in every deal.
   */
  dealRack() {
    const anchors = WORDS.filter((word) => word.length >= 6 && word.length <= 8);
    const anchor = anchors[Math.floor(this.rng() * anchors.length)];
    const letters = [...anchor];
    while (letters.length < RACK_SIZE) letters.push(drawLetter(this.rng));
    return shuffle(this.rng, letters);
  }

  /** The round starts when the player leaves the how-to screen. */
  start() {
    this.resetRound();
    this.screen = SCREEN_PLAY;
  }

  /** Seconds left on the round's clock. */
  get timeLeft() {
    return Math.max(0, ROUND_SECONDS - this.elapsed);
  }

  /** The streak multiplier: every unbroken run of good words adds a fifth, up to double at five. */
  multiplier() {
    return 1 + Math.min(this.streak, 5) * 0.2;
  }

  /** The word the picked tiles currently spell, in pick order. */
  currentWord() {
    return this.picked.map((index) => this.rack[index]).join('');
  }

  /** Pick a rack tile for the word being built; a tile already picked stays picked. */
  pickTile(index) {
    if (this.screen !== SCREEN_PLAY || this.over) return;
    if (index < 0 || index >= this.rack.length || this.picked.includes(index)) return;
    this.picked.push(index);
  }

  /** Type a letter: pick the first unpicked tile that carries it, if the rack has one to spare. */
  typeLetter(letter) {
    const index = this.rack.findIndex((tile, i) => tile === letter && !this.picked.includes(i));
    if (index !== -1) this.pickTile(index);
  }

  /** Unpick the last tile of the word being built. */
  eraseLast() {
    this.picked.pop();
  }

  /** Put every picked tile back. */
  clearWord() {
    this.picked = [];
  }

  /** Rearrange the rack; the word being built goes back with its tiles. */
  shuffleRack() {
    if (this.screen !== SCREEN_PLAY || this.over) return;
    this.clearWord();
    shuffle(this.rng, this.rack);
  }

  /**
   * Score the word being built. A word in the list cools the lava by its length and pays its
   * length times ten, times the streak multiplier — doubled again, cooling and all, when it
   * belongs to the round's theme. A word not in the list breaks the streak and stirs the lava up.
   * Either way the picked tiles are spent and fresh ones are dealt in their place.
   */
  submitWord() {
    if (this.screen !== SCREEN_PLAY || this.over) return;
    const word = this.currentWord();
    if (word.length < MIN_WORD_LENGTH) {
      this.feedback = { text: `Too short — words need ${MIN_WORD_LENGTH} or more letters.`, kind: 'info' };
      return;
    }
    if (!isWord(word)) {
      this.streak = 0;
      this.lava = Math.min(100, this.lava + BAD_GUESS_LAVA);
      this.feedback = { text: `"${word}" is not in the word list — streak lost, lava stirred up!`, kind: 'bad' };
      this.replacePickedTiles();
      return;
    }
    const themed = isThemeWord(this.theme, word);
    const points = Math.round(word.length * 10 * this.multiplier() * (themed ? 2 : 1));
    const cooling = (3 + word.length) * (themed ? 2 : 1);
    this.score += points;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.lava = Math.max(0, this.lava - cooling);
    this.wordsPlayed.push(word);
    if (this.bestWord === null || points > this.bestWord.points) this.bestWord = { word, points };
    this.feedback = themed
      ? { text: `THEME WORD ×2! "${word}" +${points} points, lava down ${cooling}.`, kind: 'theme' }
      : { text: `"${word}" +${points} points, lava down ${cooling}.`, kind: 'good' };
    this.replacePickedTiles();
  }

  /** Fresh tiles for the ones a submitted word spent, so the rack is always ten letters. */
  replacePickedTiles() {
    for (const index of this.picked) this.rack[index] = drawLetter(this.rng);
    this.picked = [];
  }

  /** How fast the lava climbs, in percent a second: gentle at first, greedy by the end —
   *  tuned so a player who stops spelling erupts around the one-minute mark, not at the whistle. */
  lavaRisePerSecond() {
    return 0.5 + this.elapsed * 0.016;
  }

  /**
   * Advance the round. The lava climbs; at 100 the volcano erupts and the round is lost, and a
   * player still standing when the clock runs out has saved the village and won.
   */
  tick(seconds) {
    if (this.screen !== SCREEN_PLAY || this.over) return;
    this.elapsed += seconds;
    this.lava = Math.min(100, this.lava + this.lavaRisePerSecond() * seconds);
    if (this.lava >= 100) {
      this.over = true;
      this.won = false;
      this.screen = SCREEN_END;
    } else if (this.elapsed >= ROUND_SECONDS) {
      this.over = true;
      this.won = true;
      this.screen = SCREEN_END;
    }
  }
}
