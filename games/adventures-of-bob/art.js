// Pictures for Adventures of Bob, drawn pixel by pixel. Each picture is a little map of
// letters; every letter is one color from the palette below. '.' means see-through.
const palette = {
  o: '#2a1c14', // outline
  r: '#d8412f', R: '#9c2a1f', w: '#ffffff',          // Bob's red cap
  s: '#f2c79a', S: '#d9a476', e: '#1d1d24',          // skin and eyes
  b: '#3a6fd8', B: '#284f9e',                        // blue shirt
  p: '#e08a2a', P: '#b0661a',                        // backpack
  n: '#6b4a2b', k: '#3a2614',                        // pants and boots
  y: '#e8b040', Y: '#a8701c', g: '#9ccc68', G: '#5f9a3a', // snail
  m: '#9aa0aa', M: '#5c6068',                        // spikes
};

// Bob, facing right. Three pictures: standing, a walking step, and jumping.
const bobTop = [
  '....oooooo......',
  '...orrrrrro.....',
  '..orrrrrrrro....',
  '..orrrwrrrrooo..',
  '..oRRRRRRRRRRRo.',
  '..ossssssssoo...',
  '..ossssseseo....',
  '.opossssssso....',
  '.oposssSSsso....',
  '.oppossssso.....',
  '.oppobbbbbo.....',
  '.oppobbbbbbo....',
  '.opobbbbbsbo....',
  '.oopobbbbsso....',
  '...oBBBBBBo.....',
  '...onnnnnno.....',
];
const bobFrames = {
  'bob-stand': [...bobTop,
    '...onnoonno.....',
    '...onno.onno....',
    '...onno..onno...',
    '...okko..okko...',
    '..okkko..okkko..',
    '..ooooo..ooooo..',
  ],
  'bob-step': [...bobTop,
    '....onnnno......',
    '....onnnno......',
    '....onnnno......',
    '....okkkko......',
    '...okkkkkko.....',
    '...oooooooo.....',
  ],
  'bob-jump': [...bobTop,
    '..onno..onno....',
    '.onno....onno...',
    '.okko.....okko..',
    'okkko.....okkko.',
    'ooooo.....ooooo.',
    '................',
  ],
};

const snail = [
  '......oooo......',
  '.....oyyyyo.....',
  '....oyYyyYyo....',
  '...oyYooooYyo...',
  '...oyYoyyoYyo...',
  '...oyYyyoyYyo...',
  'oo.oyyYYYYyyo...',
  'ogo.oyyyyyyo....',
  'oggo.oooooo.....',
  'ogggggggggggo...',
  'ogGgggggggGggo..',
  '.ooooooooooooo..',
];

const spikes = [
  '...o.......o....',
  '..omo.....omo...',
  '..omo.....omo...',
  '.ommMo...ommMo..',
  '.ommMo...ommMo..',
  'ommmMMo.ommmMMo.',
  'oooooooooooooooo',
];

// Turn a letter map into a texture, each map pixel drawn as size × size real pixels.
function fromMap(scene, key, rows, size = 2) {
  if (scene.textures.exists(key)) return;
  const width = Math.max(...rows.map(row => row.length));
  const texture = scene.textures.createCanvas(key, width * size, rows.length * size);
  const context = texture.getContext();
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      if (!palette[letter]) return;
      context.fillStyle = palette[letter];
      context.fillRect(x * size, y * size, size, size);
    });
  });
  texture.refresh();
}

// A 32 × 32 ground tile with a shaded top, drawn pixel by pixel with a little speckle so
// it doesn't look flat. look is 'grass', 'cave', or 'cloud'.
const tileLooks = {
  grass: { top: ['#7fcf5a', '#5fae44', '#3f8a2e'], body: ['#8a5a32', '#74482a', '#a06c3e'] },
  cave: { top: ['#a8a4b4', '#86829a', '#605c74'], body: ['#4a4658', '#3a3648', '#5a5668'] },
  cloud: { top: ['#ffffff', '#eef4ff', '#d4e2f8'], body: ['#e6eefc', '#d4e2f8', '#f4f8ff'] },
};
function makeTile(scene, look) {
  const key = `tile-${look}`;
  if (scene.textures.exists(key)) return key;
  const { top, body } = tileLooks[look];
  const texture = scene.textures.createCanvas(key, 32, 32);
  const context = texture.getContext();
  let seed = look.length * 97;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let y = 0; y < 32; y += 1) {
    for (let x = 0; x < 32; x += 1) {
      const roll = random();
      let color;
      if (y < 6) color = y === 0 ? top[0] : y > 3 && roll < 0.4 ? top[2] : top[1];
      else color = roll < 0.12 ? body[1] : roll > 0.94 ? body[2] : body[0];
      // Little grass blades hanging over the edge of the top.
      if (y === 6 && look === 'grass' && roll < 0.35) color = top[2];
      context.fillStyle = color;
      context.fillRect(x, y, 1, 1);
    }
  }
  texture.refresh();
  return key;
}

function makeStar(scene) {
  if (scene.textures.exists('star')) return;
  const g = scene.make.graphics({ add: false });
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 ? 5 : 11;
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    points.push({ x: 12 + Math.cos(angle) * radius, y: 12 + Math.sin(angle) * radius });
  }
  g.fillStyle(0x8a5a10).fillPoints(points.map(p => ({ x: p.x + 1, y: p.y + 1 })), true);
  g.fillStyle(0xffd23f).fillPoints(points, true);
  g.fillStyle(0xfff6b0).fillCircle(10, 9, 2);
  g.generateTexture('star', 24, 24);
  g.destroy();
}

function makeFlag(scene) {
  if (scene.textures.exists('flag')) return;
  const g = scene.make.graphics({ add: false });
  g.fillStyle(0x2a1c14).fillRect(4, 0, 5, 96);
  g.fillStyle(0xd8d8e0).fillRect(5, 0, 3, 96);
  g.fillStyle(0xffd23f).fillCircle(6, 3, 4);
  g.fillStyle(0x2a1c14).fillTriangle(9, 8, 48, 22, 9, 36);
  g.fillStyle(0xd8412f).fillTriangle(9, 10, 44, 22, 9, 34);
  g.generateTexture('flag', 50, 96);
  g.destroy();
}

// ---- The open world and Bob's village ----

// Draw pixel by pixel into a new texture. paint(set) calls set(x, y, '#rrggbb').
function pixels(scene, key, width, height, paint) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, width, height);
  const context = texture.getContext();
  paint((x, y, color) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    context.fillStyle = color;
    context.fillRect(x, y, 1, 1);
  });
  texture.refresh();
}

function speckled(scene, key, base, dark, light, seed) {
  pixels(scene, key, 32, 32, set => {
    for (let y = 0; y < 32; y += 1) {
      for (let x = 0; x < 32; x += 1) {
        seed = (seed * 16807) % 2147483647;
        const roll = seed / 2147483647;
        set(x, y, roll < 0.1 ? dark : roll > 0.95 ? light : base);
      }
    }
  });
}

// A big stone castle in the style of Nathan's Slashing Swords town, drawn new for Bob:
// shaded stone blocks, two round towers with battlements and pointed roofs topped with gold,
// a battlemented keep between them, tall arched windows glowing warm like Connor's castles,
// banners with a gold crown, an arched double door with iron bands and a lantern on each
// side, and ivy climbing the stone. banner and roof are the castle's colors.
// stoneTint nudges the stone toward the castle's own color, like Connor's colored halls.
function castle(scene, key, { banner, roof, tall = false, stoneTint = 0 }) {
  const width = 150;
  const height = tall ? 172 : 148;
  const outline = '#1e1620';
  const hex = value => `#${value.map(c => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('')}`;
  const parse = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  const shade = (color, amount) => hex(parse(color).map(c => (amount > 0 ? c + (255 - c) * amount : c * (1 + amount))));
  let seed = key.length * 131;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const tones = Array.from({ length: 400 }, () => (random() - 0.5) * 0.16);

  pixels(scene, key, width, height, set => {
    // Stone blocks 10 × 6, every other row shifted, each with its own tone, a light top-left
    // edge and a dark bottom edge. light shades a tower: brighter on the left, darker right.
    const stone = (x, y, light = 0) => {
      const row = Math.floor(y / 6);
      const shifted = x + (row % 2) * 5;
      const inRow = y % 6;
      const inBlock = shifted % 10;
      if (inRow === 5 || inBlock === 9) return '#6a6276';
      let amount = tones[(row * 17 + Math.floor(shifted / 10)) % tones.length] + light;
      if (inRow === 0 || inBlock === 0) amount += 0.16;
      if (inRow === 4) amount -= 0.12;
      const base = parse('#b8b0c4').map((c, i) => c + (parse(banner)[i] - c) * stoneTint);
      return shade(hex(base), amount);
    };
    // An arched window glowing warm: bright yellow at the top fading to orange.
    const archWindow = (cx, top, w, h) => {
      for (let y = top - 2; y < top + h + 3; y += 1) {
        for (let x = cx - w / 2 - 2; x < cx + w / 2 + 2; x += 1) {
          const dx = x - cx + 0.5;
          const inArch = y >= top + w / 2 || Math.hypot(dx, y - (top + w / 2)) <= w / 2;
          const inFrame = y >= top + w / 2 - 2 || Math.hypot(dx, y - (top + w / 2)) <= w / 2 + 2;
          if (y >= top + h + 1) { set(x, y, shade('#cac4d4', 0.1)); continue; } // sill
          if (inArch && y <= top + h) {
            const t = (y - top) / h;
            const glow = t < 0.35 ? '#fff0a8' : t < 0.7 ? '#ffd060' : '#e89a38';
            set(x, y, Math.abs(dx) < 0.6 && y > top + 3 ? '#5a3a22' : glow); // a center mullion
          } else if (inFrame) set(x, y, outline);
        }
      }
    };
    const towerWidth = 34;
    const wallTop = tall ? 70 : 56;
    const towerTop = wallTop - 22;

    // The keep: the wall between the towers, with battlements.
    for (let y = wallTop; y < height; y += 1) {
      for (let x = towerWidth - 4; x < width - towerWidth + 4; x += 1) set(x, y, y >= height - 6 ? shade(stone(x, y), -0.25) : stone(x, y));
    }
    for (let x = towerWidth - 2; x < width - towerWidth + 2; x += 1) {
      if (Math.floor(x / 7) % 2 === 0) for (let y = wallTop - 7; y < wallTop; y += 1) set(x, y, y === wallTop - 7 ? shade('#cac4d4', 0.2) : stone(x, y, 0.08));
    }
    for (let x = towerWidth - 4; x < width - towerWidth + 4; x += 1) set(x, height - 1, outline);

    // Towers with battlements, pointed roofs, and gold tops with a little flag.
    for (const left of [0, width - towerWidth]) {
      for (let y = towerTop; y < height; y += 1) {
        for (let x = left; x < left + towerWidth; x += 1) {
          const across = (x - left) / towerWidth;
          if (x === left || x === left + towerWidth - 1 || y === height - 1) { set(x, y, outline); continue; }
          set(x, y, stone(x, y, 0.18 - across * 0.36));
        }
      }
      for (let x = left - 2; x < left + towerWidth + 2; x += 1) {
        if (Math.floor((x - left + 2) / 6) % 2 === 0) for (let y = towerTop - 8; y < towerTop; y += 1) set(x, y, y === towerTop - 8 || x === left - 2 ? outline : stone(x, y, 0.1));
        set(x, towerTop, outline);
      }
      const peak = towerTop - 40;
      const mid = left + towerWidth / 2;
      for (let y = peak; y < towerTop - 8; y += 1) {
        const half = Math.round((y - peak) * (towerWidth / 2 + 2) / 32);
        for (let x = mid - half; x <= mid + half; x += 1) {
          if (x === mid - half || x === mid + half) { set(x, y, outline); continue; }
          const scale = (y - peak) % 5 === 4 ? -0.25 : 0;
          set(x, y, shade(roof, (x < mid ? 0.18 : -0.18) + scale));
        }
      }
      for (let y = peak - 6; y < peak; y += 1) set(mid, y, '#e8c040');
      for (let y = peak - 12; y < peak - 6; y += 1) for (let x = mid + 1; x < mid + 1 + (peak - 6 - y); x += 1) set(x, y, banner);
      set(mid, peak - 13, '#e8c040');
      archWindow(mid, towerTop + 14, 10, 18);
      archWindow(mid, towerTop + 52, 10, 16);
      // Ivy climbing the outer side of each tower.
      const ivyX = left === 0 ? left + 4 : left + towerWidth - 10;
      for (let i = 0; i < 70; i += 1) {
        const x = ivyX + Math.floor(random() * 7);
        const y = height - 4 - Math.floor(random() * random() * 70);
        set(x, y, random() < 0.5 ? '#3f8a3a' : '#5fae44');
      }
    }

    // Two windows on the keep.
    archWindow(width / 2 - 26, wallTop + 12, 10, 18);
    archWindow(width / 2 + 26, wallTop + 12, 10, 18);

    // Banners hanging from gold rods, each with a gold crown.
    for (const bx of [width / 2 - 14, width / 2 + 4]) {
      for (let x = bx - 2; x < bx + 12; x += 1) set(x, wallTop + 4, '#e8c040');
      for (let y = wallTop + 5; y < wallTop + 44; y += 1) {
        const point = y > wallTop + 38 ? y - (wallTop + 38) : 0;
        for (let x = bx + point; x < bx + 10 - point; x += 1) {
          const trim = x === bx + point || x === bx + 9 - point;
          set(x, y, trim ? '#e8c040' : shade(banner, x < bx + 5 ? 0.06 : -0.1));
        }
      }
      for (const [x, y] of [[bx + 2, 14], [bx + 5, 13], [bx + 7, 14], [bx + 2, 15], [bx + 3, 15], [bx + 4, 15], [bx + 5, 15], [bx + 6, 15], [bx + 7, 15]]) {
        set(x, wallTop + y, '#ffe070');
      }
    }

    // The arched double door, with a stone arch around it and iron bands.
    const doorW = 26;
    const doorTop = height - 38;
    const doorLeft = width / 2 - doorW / 2;
    for (let y = doorTop - 4; y < height - 1; y += 1) {
      for (let x = doorLeft - 4; x < doorLeft + doorW + 4; x += 1) {
        const dx = x - (doorLeft + doorW / 2) + 0.5;
        const archY = doorTop + doorW / 2;
        const inDoor = y >= archY || Math.hypot(dx, y - archY) <= doorW / 2;
        const inArch = y >= archY || Math.hypot(dx, y - archY) <= doorW / 2 + 4;
        if (inDoor) {
          const band = (y - doorTop) % 12 === 6;
          const middle = Math.abs(dx) < 1;
          set(x, y, middle ? outline : band ? '#3a3440' : (x - doorLeft) % 4 === 0 ? '#5a3a22' : '#7a4e2c');
        } else if (inArch) {
          set(x, y, Math.floor(Math.atan2(y - archY, dx) * 4) % 2 ? '#d4cede' : '#a8a0b4');
        }
      }
    }
    // Lanterns on each side of the door, with a warm glow.
    for (const lx of [doorLeft - 12, doorLeft + doorW + 10]) {
      for (let y = doorTop + 4; y < doorTop + 14; y += 1) for (let x = lx - 1; x < lx + 3; x += 1) {
        set(x, y, y === doorTop + 4 || y === doorTop + 13 ? outline : x === lx - 1 || x === lx + 2 ? outline : '#ffe070');
      }
    }
  });
}

// A shop like a market stall house: timber walls, a striped awning, and crates out front.
function shop(scene) {
  pixels(scene, 'house-shop', 104, 92, set => {
    for (let y = 36; y < 92; y += 1) {
      for (let x = 8; x < 96; x += 1) {
        const beam = x % 22 === 8 || y === 36 || y === 91 || x === 95;
        set(x, y, beam ? '#5a3a22' : '#efe0c0');
      }
    }
    for (let y = 0; y < 38; y += 1) {
      const half = Math.round((y + 4) * 54 / 38);
      for (let x = 52 - half; x < 52 + half; x += 1) set(x, y, x === 52 - half || x === 52 + half - 1 || y === 37 ? '#2a1c14' : (x + Math.floor(y / 5)) % 7 === 0 ? '#9a3a24' : '#c8503a');
    }
    // Striped awning over the counter.
    for (let y = 48; y < 58; y += 1) for (let x = 14; x < 90; x += 1) set(x, y, y === 57 ? '#2a1c14' : Math.floor(x / 6) % 2 ? '#e8b030' : '#fff4d6');
    for (let y = 58; y < 70; y += 1) for (let x = 18; x < 86; x += 1) set(x, y, '#6b4428');
    // Door and crates.
    for (let y = 70; y < 91; y += 1) for (let x = 44; x < 60; x += 1) set(x, y, x === 44 || x === 59 || y === 70 ? '#2a1c14' : '#8a5a32');
    for (const cx of [14, 74]) for (let y = 76; y < 91; y += 1) for (let x = cx; x < cx + 14; x += 1) {
      set(x, y, x === cx || x === cx + 13 || y === 76 || y === 90 || x - cx === y - 76 ? '#5a3a22' : '#b07a44');
    }
  });
}

// One section of town wall, the same stone as the castles, with battlements along the top.
function townWall(scene) {
  pixels(scene, 'town-wall', 32, 40, set => {
    for (let y = 0; y < 40; y += 1) {
      for (let x = 0; x < 32; x += 1) {
        if (y < 8 && Math.floor(x / 8) % 2) continue;
        const row = Math.floor(y / 8);
        const seam = y % 8 === 7 || (x + (row % 2) * 8) % 16 === 0;
        set(x, y, y === 0 || (y < 8 && (x % 8 === 0 || x % 8 === 7)) ? '#2a1c14' : seam ? '#7a7484' : y < 12 ? '#cac4d4' : '#b4aebe');
      }
    }
  });
}

// An empty building plot: brown dirt with a little fence.
function plot(scene) {
  pixels(scene, 'plot', 96, 64, set => {
    for (let y = 8; y < 64; y += 1) {
      for (let x = 0; x < 96; x += 1) {
        const fence = (y === 8 || y === 63) && x % 2 === 0 || (x === 0 || x === 95) && y % 2 === 0;
        set(x, y, fence ? '#8a5a32' : (x * 7 + y * 3) % 13 === 0 ? '#6b4a2b' : '#9a7048');
      }
    }
  });
}

// A portal: a black stone arch with shimmering swirling color inside (Nathan's design).
// Three pictures with the swirl turned a little further each time, shown one after another.
export const portalColors = { green: ['#1f6a2a', '#4cbf4c', '#b8ffb0'], purple: ['#3a1060', '#8030c8', '#c478ff'],
  orange: ['#7a3010', '#e8782a', '#ffd08a'], gray: ['#2a2a30', '#4a4a52', '#6a6a72'] };
function portal(scene, look) {
  const [deep, mid, light] = portalColors[look];
  for (let frame = 0; frame < 3; frame += 1) {
    pixels(scene, `portal-${look}-${frame}`, 48, 72, set => {
      for (let y = 0; y < 72; y += 1) {
        for (let x = 0; x < 48; x += 1) {
          const outside = y < 24 ? Math.hypot(x - 23.5, y - 24) > 24 : false;
          if (outside) continue;
          const inside = y < 24 ? Math.hypot(x - 23.5, y - 24) <= 17 : x >= 7 && x <= 40 && y < 66;
          if (!inside) { set(x, y, y % 9 === 0 ? '#0c0a10' : '#1c1824'); continue; }
          const dx = x - 23.5;
          const dy = (y - 38) * 0.7;
          const swirl = Math.sin(Math.atan2(dy, dx) * 2 + Math.hypot(dx, dy) * 0.45 - frame * 2.1);
          set(x, y, swirl > 0.4 ? light : swirl > -0.3 ? mid : deep);
        }
      }
    });
  }
}

export function makeWorldArt(scene) {
  speckled(scene, 'world-grass', '#6fbf5a', '#5aa648', '#9ce07c', 7);
  speckled(scene, 'world-path', '#d9c08a', '#c2a670', '#ecd9a8', 11);
  // Castles for Bob's home, the Workshop, and the Lookout Tower, and a shop with an awning,
  // following the Slashing Swords town design.
  castle(scene, 'house-bob', { banner: '#c8442f', roof: '#c8442f', stoneTint: 0.12 });
  castle(scene, 'house-workshop', { banner: '#3a6fd8', roof: '#3a6fd8', stoneTint: 0.22 });
  castle(scene, 'house-tower', { banner: '#8030c8', roof: '#8030c8', tall: true, stoneTint: 0.22 });
  shop(scene);
  townWall(scene);
  plot(scene);
  for (const look of Object.keys(portalColors)) portal(scene, look);
  // A small tree for decoration: a round leafy top on a trunk.
  pixels(scene, 'world-tree', 48, 60, set => {
    for (let y = 0; y < 60; y += 1) {
      for (let x = 0; x < 48; x += 1) {
        const d = Math.hypot(x - 24, y - 20);
        if (d <= 20) set(x, y, d > 18.5 ? '#1f4a23' : (x + y) % 7 === 0 ? '#3f8a3a' : x < 22 && y < 18 ? '#7fcf5a' : '#5fae44');
        else if (y > 36 && x >= 20 && x <= 27) set(x, y, x === 20 || x === 27 ? '#3a2614' : '#6b4a2b');
      }
    }
  });
}

export function makeArt(scene) {
  for (const [key, rows] of Object.entries(bobFrames)) fromMap(scene, key, rows);
  fromMap(scene, 'snail', snail);
  fromMap(scene, 'spikes', spikes);
  for (const look of Object.keys(tileLooks)) makeTile(scene, look);
  makeStar(scene);
  makeFlag(scene);
}
