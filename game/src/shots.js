// The screenshot scenes behind ?shot=howto|play|streak|end. Each one stages a real position of
// the game — a rack, a word half built, the feedback the last word earned — by setting the game's
// own fields, so the frame is what play actually looks like and the same seed gives the same frame.

import { SCREEN_END, SCREEN_HOWTO, SCREEN_PLAY } from './game.js';

/** Put `game` into the named scene (any other name is the how-to screen), ready to be drawn. */
export function stageShot(name, game) {
  if (name === 'play') {
    game.screen = SCREEN_PLAY;
    game.theme = 'OCEAN';
    game.rack = ['W', 'A', 'V', 'E', 'S', 'A', 'N', 'D', 'O', 'R'];
    game.picked = [4, 5, 6]; // S A N, on the way to SAND
    game.score = 340;
    game.streak = 2;
    game.bestStreak = 2;
    game.lava = 58;
    game.elapsed = 34;
    game.wordsPlayed = ['WAVE', 'CORAL'];
    game.bestWord = { word: 'WAVE', points: 160 };
    game.feedback = { text: 'THEME WORD ×2! "WAVE" +160 points, lava down 14.', kind: 'theme' };
    return;
  }
  if (name === 'streak') {
    game.screen = SCREEN_PLAY;
    game.theme = 'GARDEN';
    game.rack = ['F', 'L', 'O', 'W', 'E', 'R', 'S', 'U', 'N', 'P'];
    game.picked = [0, 1, 2, 3, 4]; // F L O W E, one letter short of FLOWER
    game.score = 890;
    game.streak = 5;
    game.bestStreak = 5;
    game.lava = 71;
    game.elapsed = 52;
    game.wordsPlayed = ['SEED', 'FERN', 'VINE', 'PETAL', 'BLOOM'];
    game.bestWord = { word: 'BLOOM', points: 200 };
    game.feedback = { text: '"BLOOM" +200 points, lava down 8 — the streak is at full heat!', kind: 'good' };
    return;
  }
  if (name === 'end') {
    game.screen = SCREEN_END;
    game.over = true;
    game.won = false;
    game.theme = 'OCEAN';
    game.score = 1240;
    game.streak = 0;
    game.bestStreak = 6;
    game.lava = 100;
    game.elapsed = 68;
    game.wordsPlayed = ['WAVE', 'SAND', 'CORAL', 'TIDE', 'SHELL', 'SEASHELL', 'REEF', 'FOAM', 'SAIL', 'DRIFT', 'PEARL'];
    game.bestWord = { word: 'SEASHELL', points: 320 };
    game.feedback = { text: 'The lava reached 100%.', kind: 'bad' };
    return;
  }
  game.screen = SCREEN_HOWTO;
  game.theme = 'OCEAN';
}
