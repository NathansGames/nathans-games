// Everything Bob has done that should be kept: which lands are beaten, his stars, what he
// has built in the village, and his upgrades. Saving writes this; loading puts it back.
export const buildings = {
  // Build them with stars. Each one helps Bob in its own way.
  shop: { name: 'Star Shop', cost: 5, help: 'Buy an extra heart for 6 stars (up to 3).' },
  workshop: { name: 'Workshop', cost: 10, help: 'Make Spring Boots for 8 stars: jump again in the air.' },
  tower: { name: 'Lookout Tower', cost: 15, help: 'Bopping a snail gives Bob a star.' },
};
export const heartPrice = 6;
export const maxExtraHearts = 3;
export const bootsPrice = 8;

function fresh() {
  return { landsBeaten: 0, stars: 0, built: {}, hearts: 0, springBoots: false };
}

export const progress = fresh();

export function resetProgress() {
  Object.assign(progress, fresh(), { built: {} });
}

// Saves are kept in this browser, in 3 slots.
const slotKey = slot => `adventures-of-bob-slot-${slot}`;

export function saveSlot(slot) {
  localStorage.setItem(slotKey(slot), JSON.stringify({ version: 1, savedAt: Date.now(), progress }));
}

export function readSlot(slot) {
  try {
    const data = JSON.parse(localStorage.getItem(slotKey(slot)));
    return data?.version === 1 ? data : null;
  } catch {
    return null;
  }
}

// Put a saved game back. Missing pieces get their starting values, so older saves still load.
export function loadSlot(slot) {
  const data = readSlot(slot);
  if (!data) return false;
  const saved = data.progress ?? {};
  Object.assign(progress, fresh(), {
    landsBeaten: Number.isInteger(saved.landsBeaten) ? saved.landsBeaten : 0,
    stars: Number.isInteger(saved.stars) ? saved.stars : 0,
    built: typeof saved.built === 'object' && saved.built ? { ...saved.built } : {},
    hearts: Number.isInteger(saved.hearts) ? Math.min(maxExtraHearts, saved.hearts) : 0,
    springBoots: Boolean(saved.springBoots),
  });
  return true;
}

export function slotSummary(slot) {
  const data = readSlot(slot);
  if (!data) return `Slot ${slot} · empty`;
  const p = data.progress;
  return `Slot ${slot} · ${p.landsBeaten} land${p.landsBeaten === 1 ? '' : 's'} beaten · ${p.stars} stars`;
}
