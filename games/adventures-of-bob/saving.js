import { loadSlot, resetProgress, saveSlot, slotSummary } from './progress.js';

// The Save / Load bar above the game: pick one of 3 slots, then Save, Load, or start a new
// game. Saves are kept in this browser.
export function setUpSaving(game) {
  const slots = document.querySelector('#save-slot');
  const notice = document.querySelector('#save-notice');
  const refresh = () => {
    const chosen = slots.value || '1';
    slots.replaceChildren(...[1, 2, 3].map(slot => {
      const option = document.createElement('option');
      option.value = String(slot);
      option.textContent = slotSummary(slot);
      return option;
    }));
    slots.value = chosen;
  };
  const say = text => { notice.textContent = text; };
  // Loading or starting over goes back to Bob's world, wherever he was.
  const backToWorld = news => {
    game.scene.getScenes(true).forEach(scene => scene.scene.stop());
    game.scene.start('World', { news });
  };

  document.querySelector('#save-button').addEventListener('click', () => {
    saveSlot(Number(slots.value));
    refresh();
    say(`Saved to slot ${slots.value}.`);
  });
  document.querySelector('#load-button').addEventListener('click', () => {
    if (!loadSlot(Number(slots.value))) return say(`Slot ${slots.value} is empty.`);
    say(`Loaded slot ${slots.value}.`);
    backToWorld(`Loaded slot ${slots.value}. Welcome back, Bob!`);
  });
  document.querySelector('#new-button').addEventListener('click', () => {
    resetProgress();
    say('Started a new game. Your save slots are still there.');
    backToWorld('A new adventure begins!');
  });
  refresh();
}
