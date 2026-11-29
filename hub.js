import { games } from './games.js';

// The Starstruck Gaming home page: a drop-down menu of every game, and a Play button.
const list = document.querySelector('#game-list');
const about = document.querySelector('#about');
const play = document.querySelector('#play');

for (const game of games) {
  const option = document.createElement('option');
  option.value = game.folder;
  option.textContent = game.by ? `${game.name} · by ${game.by}` : game.name;
  list.append(option);
}

const chosen = () => games.find(game => game.folder === list.value) ?? games[0];
const showAbout = () => {
  const game = chosen();
  about.textContent = game ? `${game.about ?? ''}${game.by ? ` Made by ${game.by}.` : ''}` : '';
};
list.addEventListener('change', showAbout);
showAbout();

play.addEventListener('click', () => {
  location.href = `./games/${chosen().folder}/`;
});
