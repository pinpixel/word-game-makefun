// The player's hands: clicks on tiles and buttons (one delegated listener, since render.js
// redraws the screen) and the keyboard — letters build the word, Enter plays it, Backspace takes
// a letter back, Escape clears, and Space shuffles the rack (Space starts a round elsewhere).

import { SCREEN_HOWTO, SCREEN_END } from './game.js';

/** Wire every control of `game` under `root`; `changed` runs after any move that may redraw. */
export function attachInput(root, game, changed) {
  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (target === null) return;
    const action = target.dataset.action;
    if (action === 'start') game.start();
    else if (action === 'tile') game.pickTile(Number(target.dataset.index));
    else if (action === 'submit') game.submitWord();
    else if (action === 'clear') game.clearWord();
    else if (action === 'shuffle') game.shuffleRack();
    changed();
  });

  window.addEventListener('keydown', (event) => {
    if (game.screen === SCREEN_HOWTO || game.screen === SCREEN_END) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        game.start();
        changed();
      }
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) game.typeLetter(event.key.toUpperCase());
    else if (event.key === 'Backspace') {
      event.preventDefault();
      game.eraseLast();
    } else if (event.key === 'Enter') game.submitWord();
    else if (event.key === 'Escape') game.clearWord();
    else if (event.key === ' ') {
      event.preventDefault();
      game.shuffleRack();
    } else return;
    changed();
  });
}
