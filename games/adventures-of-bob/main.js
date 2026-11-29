import Phaser from 'phaser';
import { makeArt } from './art.js';
import { lands } from './lands.js';
import { progress } from './progress.js';
import World from './world.js';
import { setUpSaving } from './saving.js';

// Adventures of Bob: walk Bob's world, build up his village with stars, and step through
// portals into the lands: the Meadow, the Caves, and Cloud Hills. In a land, collect stars,
// bop snails by jumping on them, stay off the spikes, and reach the flag.
// Easy-to-change numbers are here.
const settings = {
  width: 800,
  height: 500,
  groundY: 436,
  gravity: 1300,
  runSpeed: 230,     // Pixels per second.
  jumpSpeed: 600,
  snailSpeed: 50,
  lives: 3,         // Plus one for every extra heart bought at the Star Shop.
  safeTime: 1500,    // After getting hurt, Bob can't be hurt again for this long (ms).
};

// One land: a side-view run from the start to the flag.
class Land extends Phaser.Scene {
  constructor() {
    super('Land');
  }

  init(data) {
    this.landIndex = data.landIndex ?? 0;
    this.lives = settings.lives + progress.hearts;
  }

  create() {
    makeArt(this);
    const land = lands[this.landIndex];
    this.land = land;
    this.physics.world.gravity.y = settings.gravity;
    this.physics.world.setBounds(0, 0, land.width, settings.height + 200);
    this.cameras.main.setBounds(0, 0, land.width, settings.height);
    this.drawBackground(land);

    // Ground pieces and platforms are solid from above and the sides.
    this.solid = this.physics.add.staticGroup();
    const tile = `tile-${land.look}`;
    for (const [from, to] of land.ground) {
      this.solid.add(this.add.tileSprite(from, settings.groundY, to - from, settings.height - settings.groundY + 40, tile).setOrigin(0));
    }
    for (const [x, y, width] of land.platforms) {
      this.solid.add(this.add.tileSprite(x, y, width, 24, tile).setOrigin(0));
    }

    this.stars = this.physics.add.staticGroup();
    for (const [x, y] of land.stars) this.stars.create(x, y, 'star');
    this.starsHere = 0;

    this.spikes = this.physics.add.staticGroup();
    for (const [x, y] of land.spikes) this.spikes.create(x, y, 'spikes').setOrigin(0.5, 1).refreshBody();

    this.snails = this.physics.add.group();
    for (const [x, from, to, y] of land.snails) {
      const snail = this.snails.create(x, (y ?? settings.groundY) - 12, 'snail');
      snail.from = from;
      snail.to = to;
      snail.setVelocityX(-settings.snailSpeed);
    }

    this.flag = this.physics.add.staticImage(land.flag, settings.groundY, 'flag').setOrigin(0, 1).refreshBody();

    this.bob = this.physics.add.sprite(80, settings.groundY - 60, 'bob-stand');
    this.bob.setSize(20, 40).setOffset(6, 4).setCollideWorldBounds(true);
    this.bob.body.onWorldBounds = true;
    this.cameras.main.startFollow(this.bob, true, 0.15, 0.15);
    this.safeUntil = 0;
    this.done = false;

    this.physics.add.collider(this.bob, this.solid);
    this.physics.add.collider(this.snails, this.solid);
    this.physics.add.overlap(this.bob, this.stars, (_bob, star) => this.grabStar(star));
    this.physics.add.overlap(this.bob, this.spikes, () => this.getHurt());
    this.physics.add.overlap(this.bob, this.snails, (_bob, snail) => this.meetSnail(snail));
    this.physics.add.overlap(this.bob, this.flag, () => this.reachFlag());

    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,A,D,W,SPACE,ESC');
    this.airJumps = 0;
    const textStyle = { fontFamily: 'Georgia, serif', fontSize: '18px', color: '#fff4d6', stroke: '#2a1c14', strokeThickness: 4 };
    this.label = this.add.text(12, 10, '', textStyle).setScrollFactor(0).setDepth(10);
    this.message = this.add.text(settings.width / 2, 200, '', { ...textStyle, fontSize: '30px', align: 'center' })
      .setOrigin(0.5).setScrollFactor(0).setDepth(10);
    this.showMessage(`Land ${this.landIndex + 1}: ${land.name}`, 1800);
    this.updateLabel();
  }

  drawBackground(land) {
    // A sky that fades from top to bottom, and rolling hills that move slower than Bob.
    const sky = this.add.graphics().setScrollFactor(0);
    const top = Phaser.Display.Color.HexStringToColor(land.sky[0]);
    const bottom = Phaser.Display.Color.HexStringToColor(land.sky[1]);
    for (let y = 0; y < settings.height; y += 4) {
      const mix = Phaser.Display.Color.Interpolate.ColorWithColor(top, bottom, settings.height, y);
      sky.fillStyle(Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b)).fillRect(0, y, settings.width, 4);
    }
    const hills = this.add.graphics().setScrollFactor(0.4, 0);
    hills.fillStyle(Phaser.Display.Color.HexStringToColor(land.hills).color);
    for (let x = -100; x < land.width * 0.4 + settings.width; x += 260) {
      hills.fillEllipse(x, settings.groundY + 30, 340, 220);
    }
  }

  update(time) {
    // Esc leaves the land and goes back to Bob's world. Stars collected so far are kept.
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
      this.scene.start('World', { fromLand: this.landIndex, news: `Bob left ${this.land.name}.` });
      return;
    }
    if (this.done) return;
    const k = this.keys;
    const x = Number(k.RIGHT.isDown || k.D.isDown) - Number(k.LEFT.isDown || k.A.isDown);
    this.bob.setVelocityX(x * settings.runSpeed);
    if (x) this.bob.setFlipX(x < 0);
    const onGround = this.bob.body.blocked.down || this.bob.body.touching.down;
    const jump = Phaser.Input.Keyboard.JustDown(k.SPACE) || Phaser.Input.Keyboard.JustDown(k.UP) || Phaser.Input.Keyboard.JustDown(k.W);
    if (onGround) this.airJumps = 0;
    // Spring Boots (made at the Workshop) give Bob one more jump in the air.
    if (jump && (onGround || (progress.springBoots && this.airJumps < 1))) {
      if (!onGround) this.airJumps += 1;
      this.bob.setVelocityY(-settings.jumpSpeed);
    }
    // Bob's picture: jumping in the air, stepping while running, standing still.
    const step = Math.floor(time / 140) % 2;
    this.bob.setTexture(!onGround ? 'bob-jump' : x && step ? 'bob-step' : 'bob-stand');
    this.bob.setAlpha(time < this.safeUntil && Math.floor(time / 100) % 2 ? 0.4 : 1);

    // Snails turn around at the ends of their path.
    for (const snail of this.snails.getChildren()) {
      if (snail.squished) continue;
      if (snail.x <= snail.from) snail.setVelocityX(settings.snailSpeed);
      if (snail.x >= snail.to) snail.setVelocityX(-settings.snailSpeed);
      snail.setFlipX(snail.body.velocity.x > 0);
    }

    // Falling into a pit.
    if (this.bob.y > settings.height + 60) this.fallInPit();
  }

  grabStar(star) {
    star.destroy();
    this.starsHere += 1;
    progress.stars += 1;
    this.updateLabel();
  }

  // Landing on a snail from above bops it. Walking into it hurts.
  meetSnail(snail) {
    if (snail.squished) return;
    if (this.bob.body.velocity.y > 0 && this.bob.body.bottom < snail.body.center.y) {
      snail.squished = true;
      snail.setVelocityX(0).setScale(1, 0.5);
      snail.body.enable = false;
      this.tweens.add({ targets: snail, alpha: 0, delay: 300, duration: 300, onComplete: () => snail.destroy() });
      this.bob.setVelocityY(-settings.jumpSpeed * 0.6);
      // The Lookout Tower's lookouts reward every snail Bob bops.
      if (progress.built.tower) {
        progress.stars += 1;
        this.updateLabel();
      }
      return;
    }
    this.getHurt(snail.x);
  }

  getHurt(fromX = this.bob.x - this.bob.body.velocity.x) {
    if (this.time.now < this.safeUntil || this.done) return;
    this.lives -= 1;
    this.safeUntil = this.time.now + settings.safeTime;
    this.cameras.main.shake(150, 0.008);
    this.bob.setVelocity(this.bob.x < fromX ? -220 : 220, -300);
    this.updateLabel();
    if (this.lives <= 0) this.gameOver();
  }

  fallInPit() {
    if (this.done) return;
    this.lives -= 1;
    this.updateLabel();
    if (this.lives <= 0) {
      this.gameOver();
      return;
    }
    // Back to the start of this land, a little shaken.
    this.bob.setPosition(80, settings.groundY - 60).setVelocity(0);
    this.safeUntil = this.time.now + settings.safeTime;
    this.showMessage('Whoops! Try again.', 1200);
  }

  reachFlag() {
    if (this.done) return;
    this.done = true;
    this.bob.setVelocity(0);
    this.physics.pause();
    // Beating a land opens the next land's portal.
    const firstTime = this.landIndex >= progress.landsBeaten;
    progress.landsBeaten = Math.max(progress.landsBeaten, this.landIndex + 1);
    const last = this.landIndex === lands.length - 1;
    const news = last && firstTime ? 'You beat every land! Bob is a hero!'
      : firstTime ? `${this.land.name} beaten! The ${lands[this.landIndex + 1].name} portal is open.`
        : `${this.land.name} beaten again!`;
    this.showMessage(`${this.land.name} cleared!\nStars: ${this.starsHere} / ${this.land.stars.length}`);
    this.time.delayedCall(2200, () => this.scene.start('World', { fromLand: this.landIndex, news }));
  }

  gameOver() {
    this.done = true;
    this.physics.pause();
    this.showMessage(`Out of hearts!\nBob heads home to rest.`);
    this.time.delayedCall(2200, () => this.scene.start('World', { fromLand: this.landIndex, news: 'Bob ran out of hearts. Try the land again!' }));
  }

  showMessage(text, duration = 0) {
    this.message.setText(text).setAlpha(1);
    this.tweens.killTweensOf(this.message);
    if (duration) this.tweens.add({ targets: this.message, alpha: 0, delay: duration, duration: 400 });
  }

  updateLabel() {
    this.label.setText(`${this.land.name}   Stars here: ${this.starsHere} / ${this.land.stars.length}   ★ ${progress.stars}   ${'♥'.repeat(Math.max(0, this.lives))}   Esc: leave`);
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: settings.width,
  height: settings.height,
  pixelArt: true,
  physics: { default: 'arcade' },
  scene: [World, Land],
});

setUpSaving(game);
// For testing while running npm run dev: the game is reachable as window.bobGame.
if (import.meta.env.DEV) window.bobGame = game;
