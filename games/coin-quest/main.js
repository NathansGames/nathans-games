import Phaser from 'phaser';

// Coin Quest: a starter game for Nathan and friends. Move the hero, grab coins, and dodge
// the bouncing slimes. Every coin makes the game a little harder. Change anything you like!
const settings = {
  width: 800,
  height: 500,
  heroSpeed: 220,     // Pixels per second.
  slimeSpeed: 120,
  startingSlimes: 2,
  coinsPerNewSlime: 5, // Another slime joins after this many coins.
  lives: 3,
};

// Small pictures drawn once when the game starts.
function makePictures(scene) {
  const g = scene.make.graphics({ add: false });
  // Hero: a little knight with a blue tunic and a silver helmet.
  g.fillStyle(0x2c2c3a).fillRect(6, 2, 20, 28);
  g.fillStyle(0xc8ccd6).fillRect(8, 2, 16, 10);
  g.fillStyle(0x1d1d24).fillRect(12, 6, 8, 2);
  g.fillStyle(0x3a6fd8).fillRect(8, 12, 16, 12);
  g.fillStyle(0xf2c07a).fillRect(8, 24, 6, 6).fillRect(18, 24, 6, 6);
  g.generateTexture('hero', 32, 32);
  g.clear();
  // Coin: gold with a shine.
  g.fillStyle(0x8a6a1a).fillCircle(10, 10, 10);
  g.fillStyle(0xf5c842).fillCircle(10, 10, 8);
  g.fillStyle(0xfff3b0).fillRect(6, 5, 3, 5);
  g.generateTexture('coin', 20, 20);
  g.clear();
  // Slime: a green blob with eyes.
  g.fillStyle(0x2e7a3a).fillEllipse(16, 18, 30, 24);
  g.fillStyle(0x5fd35f).fillEllipse(16, 16, 26, 20);
  g.fillStyle(0xffffff).fillCircle(11, 14, 4).fillCircle(21, 14, 4);
  g.fillStyle(0x10231e).fillCircle(12, 15, 2).fillCircle(22, 15, 2);
  g.generateTexture('slime', 32, 30);
  g.destroy();
}

class CoinQuest extends Phaser.Scene {
  constructor() {
    super('CoinQuest');
  }

  create() {
    makePictures(this);
    this.score = 0;
    this.lives = settings.lives;
    this.safeUntil = 0;
    this.over = false;

    this.hero = this.physics.add.image(settings.width / 2, settings.height / 2, 'hero').setCollideWorldBounds(true);
    this.coin = this.physics.add.image(0, 0, 'coin');
    this.placeCoin();
    this.slimes = this.physics.add.group();
    for (let i = 0; i < settings.startingSlimes; i += 1) this.addSlime();

    this.physics.add.overlap(this.hero, this.coin, () => this.grabCoin());
    this.physics.add.overlap(this.hero, this.slimes, () => this.getHit());

    this.keys = this.input.keyboard.addKeys('UP,DOWN,LEFT,RIGHT,W,A,S,D,R');
    this.label = this.add.text(12, 10, '', { fontFamily: 'Georgia, serif', fontSize: '20px', color: '#fff4d6' });
    this.message = this.add.text(settings.width / 2, settings.height / 2, '', {
      fontFamily: 'Georgia, serif', fontSize: '32px', color: '#ffe38a', align: 'center', stroke: '#1f140c', strokeThickness: 5,
    }).setOrigin(0.5);
    this.updateLabel();
  }

  update(time) {
    if (Phaser.Input.Keyboard.JustDown(this.keys.R)) {
      this.scene.restart();
      return;
    }
    if (this.over) return;
    const k = this.keys;
    const x = Number(k.RIGHT.isDown || k.D.isDown) - Number(k.LEFT.isDown || k.A.isDown);
    const y = Number(k.DOWN.isDown || k.S.isDown) - Number(k.UP.isDown || k.W.isDown);
    const move = new Phaser.Math.Vector2(x, y).normalize().scale(settings.heroSpeed);
    this.hero.setVelocity(move.x, move.y);
    if (x) this.hero.setFlipX(x < 0);
    // The hero blinks while safe after a hit.
    this.hero.setAlpha(time < this.safeUntil && Math.floor(time / 100) % 2 ? 0.4 : 1);
  }

  placeCoin() {
    this.coin.setPosition(Phaser.Math.Between(40, settings.width - 40), Phaser.Math.Between(60, settings.height - 40));
  }

  addSlime() {
    // Slimes start in a corner away from the hero and bounce around the walls.
    const corner = Phaser.Math.Between(0, 3);
    const slime = this.slimes.create(corner % 2 ? settings.width - 40 : 40, corner < 2 ? 70 : settings.height - 40, 'slime');
    slime.setCollideWorldBounds(true).setBounce(1);
    const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
    slime.setVelocity(Math.cos(angle) * settings.slimeSpeed, Math.sin(angle) * settings.slimeSpeed);
  }

  grabCoin() {
    this.score += 1;
    this.placeCoin();
    if (this.score % settings.coinsPerNewSlime === 0) this.addSlime();
    this.updateLabel();
  }

  getHit() {
    if (this.time.now < this.safeUntil || this.over) return;
    this.lives -= 1;
    this.safeUntil = this.time.now + 1500;
    this.cameras.main.shake(150, 0.01);
    this.updateLabel();
    if (this.lives > 0) return;
    this.over = true;
    this.physics.pause();
    this.message.setText(`Game over!\nCoins: ${this.score}\nPress R to play again`);
  }

  updateLabel() {
    this.label.setText(`Coins: ${this.score}   Lives: ${'♥'.repeat(Math.max(0, this.lives))}`);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: settings.width,
  height: settings.height,
  backgroundColor: '#3d6b45',
  physics: { default: 'arcade' },
  scene: CoinQuest,
});
