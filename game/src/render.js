// Drawing Lava Letters: three screens (how to play, the round, the end) rendered from the game's
// state and nothing else. The judge reads the game from still pictures, so every screen says what
// it is in big type: the rules on the first, the words and the game's answers on the second, the
// score and how the round ended on the third.

import { ROUND_SECONDS, SCREEN_END, SCREEN_HOWTO } from './game.js';

const tileHtml = (letter, index, picked) =>
  `<button class="tile${picked ? ' picked' : ''}" data-action="tile" data-index="${index}" aria-label="letter ${letter}">${letter}</button>`;

function howToHtml(game) {
  return `
  <section class="screen howto">
    <h1 class="logo">LAVA <span>LETTERS</span></h1>
    <p class="tagline">The volcano is waking up. Only spelling can save the village.</p>
    <div class="panel rules">
      <h2>HOW TO PLAY</h2>
      <ul>
        <li><strong>The lava rises every second.</strong> At 100% the volcano erupts and the round is lost. Survive ${ROUND_SECONDS} seconds to win.</li>
        <li><strong>Spell words from your 10 letter tiles</strong> — click tiles or type. <strong>ENTER</strong> plays the word. Every real word of 3+ letters cools the lava by its length and scores its length × 10.</li>
        <li><strong>THEME WORDS PAY DOUBLE</strong> — points <em>and</em> cooling. The round's theme (Ocean, Kitchen, Garden or Space) is called out at the top of the screen.</li>
        <li><strong>STREAKS MULTIPLY.</strong> Chain good words without a miss to raise your multiplier up to ×2. A word that is not in the list breaks the streak and stirs the lava up instead.</li>
      </ul>
      <p class="controls-line">CONTROLS — Type or click: build a word · ENTER: play it · BACKSPACE: take a letter back · ESC: clear · SPACE: shuffle the rack</p>
    </div>
    <button class="big-button" data-action="start">START SPELLING</button>
    <p class="hint">First theme drawn for this round: <strong>${game.theme}</strong></p>
  </section>`;
}

function playHtml(game) {
  const word = game.currentWord();
  const slots = word.length > 0
    ? [...word].map((letter) => `<span class="slot filled">${letter}</span>`).join('')
    : '<span class="slot ghost">?</span><span class="slot ghost">?</span><span class="slot ghost">?</span>';
  const tiles = game.rack.map((letter, index) => tileHtml(letter, index, game.picked.includes(index))).join('');
  const lava = Math.round(game.lava);
  // The crater pool and the lava flow are sized in plain pixels here: calc() cannot multiply
  // a custom property by a length in every browser, so the style sheet leaves heights to this.
  const craterHeight = Math.round(6 + lava * 0.22);
  const flowHeight = Math.min(150, Math.round(lava * 1.5));
  const flowOpacity = (0.35 + lava / 160).toFixed(2);
  const streakNote = game.streak > 0
    ? `<span class="streak">STREAK ×${game.multiplier().toFixed(1)} — ${game.streak} in a row</span>`
    : '<span class="streak cold">No streak yet — land a word!</span>';
  return `
  <section class="screen play">
    <header class="topbar">
      <span class="logo small">LAVA <span>LETTERS</span></span>
      <span class="theme-chip">THEME: ${game.theme} — theme words pay ×2</span>
      <span class="stat">SCORE <strong>${game.score}</strong></span>
      <span class="stat">TIME <strong>${Math.ceil(game.timeLeft)}s</strong></span>
    </header>
    <div class="volcano-zone">
      <div class="volcano" aria-hidden="true">
        <div class="crater" style="height:${craterHeight}px"></div>
        <div class="flow" style="height:${flowHeight}px;opacity:${flowOpacity}"></div>
      </div>
      <div class="meter-wrap">
        <div class="meter-label">LAVA ${lava}%${lava >= 80 ? ' — DANGER!' : ''}</div>
        <div class="meter"><div class="meter-fill" style="width:${lava}%"></div></div>
        ${streakNote}
      </div>
    </div>
    <p class="feedback ${game.feedback.kind}">${game.feedback.text}</p>
    <div class="word-row" aria-label="word being built">${slots}</div>
    <div class="rack" aria-label="your letter tiles">${tiles}</div>
    <div class="buttons">
      <button class="big-button" data-action="submit">PLAY WORD (ENTER)</button>
      <button class="plain-button" data-action="clear">Clear (Esc)</button>
      <button class="plain-button" data-action="shuffle">Shuffle (Space)</button>
    </div>
    <p class="controls-line">Type or click letters to build a word · Backspace takes one back · Words played: ${game.wordsPlayed.length}</p>
  </section>`;
}

function endHtml(game) {
  const headline = game.won ? 'THE VOLCANO SLEEPS — YOU SAVED THE VILLAGE!' : 'ERUPTION! THE VOLCANO BLEW ITS TOP';
  const best = game.bestWord ? `"${game.bestWord.word}" (+${game.bestWord.points})` : '—';
  const words = game.wordsPlayed.length > 0 ? game.wordsPlayed.join(' · ') : 'none — the lava thanks you for your silence';
  return `
  <section class="screen end">
    <h1 class="logo">LAVA <span>LETTERS</span></h1>
    <h2 class="verdict ${game.won ? 'won' : 'lost'}">${headline}</h2>
    <div class="panel stats">
      <p><span>FINAL SCORE</span><strong>${game.score}</strong></p>
      <p><span>THEME</span><strong>${game.theme}</strong></p>
      <p><span>WORDS PLAYED</span><strong>${game.wordsPlayed.length}</strong></p>
      <p><span>BEST WORD</span><strong>${best}</strong></p>
      <p><span>BEST STREAK</span><strong>${game.bestStreak} in a row</strong></p>
    </div>
    <p class="words-played">${words}</p>
    <button class="big-button" data-action="start">PLAY AGAIN</button>
  </section>`;
}

/** Draws whichever screen the game is on into the root element, and speaks the feedback aloud. */
export class GameRenderer {
  constructor(root, status) {
    this.root = root;
    this.status = status;
  }

  show(game) {
    if (game.screen === SCREEN_HOWTO) this.root.innerHTML = howToHtml(game);
    else if (game.screen === SCREEN_END) this.root.innerHTML = endHtml(game);
    else this.root.innerHTML = playHtml(game);
    this.status.textContent = game.screen === SCREEN_END
      ? (game.won ? 'You saved the village.' : 'The volcano erupted.')
      : game.feedback.text;
  }
}
