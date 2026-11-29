import Phaser from 'phaser';
import { makeArt, makeWorldArt } from './art.js';
import { lands } from './lands.js';
import { bootsPrice, buildings, heartPrice, maxExtraHearts, progress } from './progress.js';

// Bob's open world, seen from above: his village with plots to build on, and paths out to
// the portals of each land. Portals unlock one at a time: beat a land to open the next.
const view = { width: 800, height: 500 };
const worldSize = { width: 1600, height: 1000 };
const walkSpeed = 200;
const reach = 56; // How close Bob must be to use a building or portal.

// Where things stand. Buildings and plots are placed by their door (bottom middle).
const village = {
  home: { x: 260, y: 300, key: 'house-bob', name: "Bob's Castle" },
  plots: {
    shop: { x: 420, y: 300 },
    workshop: { x: 260, y: 480 },
    tower: { x: 420, y: 500 },
  },
};
const portals = [
  { x: 820, y: 260, look: 'green' },
  { x: 1180, y: 560, look: 'purple' },
  { x: 1400, y: 860, look: 'orange' },
];
// Paths as [x, y, width, height].
const paths = [
  [180, 300, 360, 40], [330, 300, 40, 240], [520, 240, 320, 40], [800, 240, 40, 360],
  [800, 560, 420, 40], [1160, 560, 40, 320], [1160, 860, 260, 40],
];
// The town wall around the village, as [x, y, width, height], with a gate on the east side
// where the road leads out to the portals.
const townWalls = [[100, 130, 480, 40], [100, 620, 480, 40], [100, 130, 32, 530], [548, 130, 32, 100], [548, 300, 32, 360]];
const trees = [[50, 140], [600, 120], [700, 420], [980, 160], [1060, 380], [1320, 300], [560, 700], [900, 760],
  [1460, 520], [1260, 720], [180, 720], [700, 920]];

export default class World extends Phaser.Scene {
  constructor() {
    super('World');
  }

  init(data) {
    this.arriveAt = data.fromLand;
    this.news = data.news ?? '';
  }

  create() {
    makeArt(this);
    makeWorldArt(this);
    this.physics.world.gravity.y = 0;
    this.physics.world.setBounds(0, 0, worldSize.width, worldSize.height);
    this.cameras.main.setBounds(0, 0, worldSize.width, worldSize.height);
    this.add.tileSprite(0, 0, worldSize.width, worldSize.height, 'world-grass').setOrigin(0);
    for (const [x, y, w, h] of paths) this.add.tileSprite(x, y, w, h, 'world-path').setOrigin(0);
    this.blockers = this.physics.add.staticGroup();
    for (const [x, y] of trees) {
      this.add.image(x, y, 'world-tree').setOrigin(0.5, 1).setDepth(y);
      this.blockers.add(this.add.zone(x, y - 8, 20, 14));
    }

    // The stone wall around the village.
    for (const [x, y, w, h] of townWalls) {
      this.add.tileSprite(x, y, w, h, 'town-wall').setOrigin(0).setDepth(y + h);
      const zone = this.add.zone(x, y + (h > w ? 0 : 20), w, h > w ? h : 20).setOrigin(0);
      this.blockers.add(zone);
    }
    // The village: Bob's castle, and each plot shows its building once it's built.
    this.places = [];
    this.add.image(village.home.x, village.home.y, village.home.key).setOrigin(0.5, 1).setDepth(village.home.y);
    this.places.push({ kind: 'home', ...village.home });
    this.plotPictures = {};
    for (const [id, spot] of Object.entries(village.plots)) {
      this.places.push({ kind: 'plot', id, ...spot });
      this.drawPlot(id);
    }

    // Portals: the next land's portal swirls; beaten lands swirl too; later ones are gray.
    portals.forEach((spot, index) => {
      const open = index <= progress.landsBeaten;
      const look = open ? spot.look : 'gray';
      const picture = this.add.image(spot.x, spot.y, `portal-${look}-0`).setOrigin(0.5, 1).setDepth(spot.y);
      if (open) {
        let frame = 0;
        this.time.addEvent({ delay: 160, loop: true, callback: () => { frame = (frame + 1) % 3; picture.setTexture(`portal-${look}-${frame}`); } });
      }
      const beaten = index < progress.landsBeaten;
      const label = `${lands[index].name}${beaten ? ' ✓' : open ? '' : ' · locked'}`;
      this.add.text(spot.x, spot.y - 80, label, this.signStyle(open ? '#5a2a7a' : '#3a3a3a')).setOrigin(0.5, 1).setDepth(2000);
      this.places.push({ kind: 'portal', index, open, ...spot });
    });

    const start = this.arriveAt !== undefined ? portals[this.arriveAt] : village.home;
    this.bob = this.physics.add.sprite(start.x, start.y + 30, 'bob-stand').setDepth(start.y + 30);
    this.bob.setSize(16, 10).setOffset(8, 34).setCollideWorldBounds(true);
    this.physics.add.collider(this.bob, this.blockers);
    this.cameras.main.startFollow(this.bob, true, 0.15, 0.15);

    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,E,SPACE,ENTER');
    const hud = { fontFamily: 'Georgia, serif', fontSize: '18px', color: '#fff4d6', stroke: '#2a1c14', strokeThickness: 4 };
    this.hud = this.add.text(12, 10, '', hud).setScrollFactor(0).setDepth(3000);
    this.prompt = this.add.text(view.width / 2, view.height - 12, '', { ...hud, fontSize: '16px', backgroundColor: '#2a1c14cc', padding: { x: 8, y: 4 } })
      .setOrigin(0.5, 1).setScrollFactor(0).setDepth(3000);
    this.notice = this.news;
    this.noticeUntil = this.news ? this.time.now + 4000 : 0;
    this.updateHud();
  }

  signStyle(color) {
    return { fontFamily: 'Georgia, serif', fontSize: '14px', fontStyle: 'bold', color: '#fff4d6', backgroundColor: color, padding: { x: 6, y: 3 } };
  }

  drawPlot(id) {
    const spot = village.plots[id];
    this.plotPictures[id]?.forEach(part => part.destroy());
    const built = progress.built[id];
    const picture = this.add.image(spot.x, spot.y, built ? `house-${id}` : 'plot').setOrigin(0.5, 1).setDepth(spot.y);
    const sign = built ? buildings[id].name : `Build ${buildings[id].name} · ${buildings[id].cost} ★`;
    const label = this.add.text(spot.x, spot.y - picture.height - 4, sign, this.signStyle(built ? '#2f5a2a' : '#7a5a1a'))
      .setOrigin(0.5, 1).setDepth(2000);
    this.plotPictures[id] = [picture, label];
  }

  update(time) {
    const k = this.keys;
    const x = Number(k.RIGHT.isDown || k.D.isDown) - Number(k.LEFT.isDown || k.A.isDown);
    const y = Number(k.DOWN.isDown || k.S.isDown) - Number(k.UP.isDown || k.W.isDown);
    const move = new Phaser.Math.Vector2(x, y).normalize().scale(walkSpeed);
    this.bob.setVelocity(move.x, move.y);
    if (x) this.bob.setFlipX(x < 0);
    this.bob.setTexture(x || y ? (Math.floor(time / 140) % 2 ? 'bob-step' : 'bob-stand') : 'bob-stand');
    this.bob.setDepth(this.bob.y);

    const place = this.places.find(p => Phaser.Math.Distance.Between(this.bob.x, this.bob.body.bottom, p.x, p.y + 10) < reach);
    const use = Phaser.Input.Keyboard.JustDown(k.E) || Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.ENTER);
    if (place && use) this.visit(place);
    this.prompt.setText(time < this.noticeUntil ? this.notice : place ? this.describe(place)
      : 'Arrows / WASD to walk · E or Space to use · Walk to a portal to start a land');
  }

  describe(place) {
    if (place.kind === 'home') return "Bob's Castle · E to rest (save your game with the buttons above)";
    if (place.kind === 'portal') {
      return place.open ? `E · Go to ${lands[place.index].name}` : `Locked · beat ${lands[place.index - 1].name} first`;
    }
    const b = buildings[place.id];
    if (!progress.built[place.id]) return `E · Build the ${b.name} for ${b.cost} ★ · ${b.help}`;
    if (place.id === 'shop') return progress.hearts >= maxExtraHearts ? 'Star Shop · You have every extra heart' : `E · Buy an extra heart for ${heartPrice} ★`;
    if (place.id === 'workshop') return progress.springBoots ? 'Workshop · Your Spring Boots are ready' : `E · Make Spring Boots for ${bootsPrice} ★`;
    return `${b.name} · ${b.help}`;
  }

  visit(place) {
    if (place.kind === 'portal') {
      if (place.open) this.scene.start('Land', { landIndex: place.index });
      return;
    }
    if (place.kind === 'home') {
      this.say('Bob rests by the fire. Use Save game above to keep your adventure.');
      return;
    }
    const b = buildings[place.id];
    if (!progress.built[place.id]) {
      if (progress.stars < b.cost) return this.say(`You need ${b.cost - progress.stars} more ★ to build the ${b.name}.`);
      progress.stars -= b.cost;
      progress.built[place.id] = true;
      this.drawPlot(place.id);
      this.say(`You built the ${b.name}! ${b.help}`);
    } else if (place.id === 'shop' && progress.hearts < maxExtraHearts) {
      if (progress.stars < heartPrice) return this.say(`You need ${heartPrice - progress.stars} more ★ for a heart.`);
      progress.stars -= heartPrice;
      progress.hearts += 1;
      this.say(`Bob has ${3 + progress.hearts} hearts now!`);
    } else if (place.id === 'workshop' && !progress.springBoots) {
      if (progress.stars < bootsPrice) return this.say(`You need ${bootsPrice - progress.stars} more ★ for Spring Boots.`);
      progress.stars -= bootsPrice;
      progress.springBoots = true;
      this.say('Spring Boots! Press jump again in the air to double jump.');
    }
    this.updateHud();
  }

  say(text) {
    this.notice = text;
    this.noticeUntil = this.time.now + 3500;
  }

  updateHud() {
    this.hud.setText(`Bob's World   ★ ${progress.stars}   Hearts: ${3 + progress.hearts}${progress.springBoots ? '   Spring Boots' : ''}`);
  }
}
