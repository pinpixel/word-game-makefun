// Lava Letters, started: build the game from the seed in the address, draw the first screen, and
// keep the lava climbing five times a second while a round runs. With ?shot=<scene> the game
// instead stages that one scene and holds it still, which is how the screenshots are taken.

import { LavaLettersGame, SCREEN_PLAY } from './game.js';
import { createRng } from './random.js';
import { GameRenderer } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const game = new LavaLettersGame(createRng(seed));
const renderer = new GameRenderer(document.getElementById('app'), document.getElementById('status'));

if (params.has('shot')) {
  stageShot(params.get('shot'), game);
  renderer.show(game);
} else {
  attachInput(document.getElementById('app'), game, () => renderer.show(game));
  renderer.show(game);
  setInterval(() => {
    if (game.screen === SCREEN_PLAY && !game.over) {
      game.tick(0.2);
      renderer.show(game);
    }
  }, 200);
}
