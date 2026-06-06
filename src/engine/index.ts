import { CANVAS_WIDTH, CANVAS_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT, SPRITE_SHEET_B64, STRIKER_PERKS, GUARDIAN_PERKS, WRAITH_PERKS, Perk } from "../constants";
import { AudioManager } from "./audio";
import { Player } from "./player";
import { Enemy } from "./enemy";
import { Bullet, EnemyBullet, Particle, PowerUp } from "./entities";

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  isMobile: boolean;
  running: boolean = false;
  paused: boolean = false;
  isDying: boolean = false;
  deathTimer: number = 0;
  lastTime: number = 0;
  shake: number = 0;
  camera = { x: 0, y: 0 };
  comboLabel: string = "COMBO";

  players: Player[] = [];
  enemies: Enemy[] = [];
  bullets: Bullet[] = [];
  enemyBullets: EnemyBullet[] = [];
  particles: Particle[] = [];
  powerUps: PowerUp[] = [];

  wave: number = 1;
  score: number = 0;
  combo: number = 0;
  comboTimer: number = 0;
  spawnTimer: number = 0;
  spawnedThisWave: number = 0;
  enemiesToSpawn: number = 0;

  keys: Record<string, boolean> = {};
  mouse = { x: 0, y: 0, down: false };
  virtualInput = {
    move: { x: 0, y: 0 },
    aim: { x: 0, y: 0 },
    firing: false
  };

  activePlayerForPerk: Player | null = null;
  audio: AudioManager;
  spriteSheet: HTMLImageElement;

  onStateUpdate: (state: any) => void;
  onLevelUp: (perks: Perk[]) => void;
  onGameOver: (stats: any) => void;

  isDuo: boolean = false;
  p2IsBot: boolean = false;

  constructor(
    canvas: HTMLCanvasElement,
    onStateUpdate: (state: any) => void,
    onLevelUp: (perks: Perk[]) => void,
    onGameOver: (stats: any) => void,
    isMobile: boolean,
    isDuo: boolean = false,
    p2IsBot: boolean = false,
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.onStateUpdate = onStateUpdate;
    this.onLevelUp = onLevelUp;
    this.onGameOver = onGameOver;
    this.isMobile = isMobile;
    this.isDuo = isDuo;
    this.p2IsBot = p2IsBot;

    this.audio = new AudioManager();
    this.spriteSheet = new Image();
    this.spriteSheet.src = SPRITE_SHEET_B64;

    this.players.push(new Player(1, this, WORLD_WIDTH / 2, WORLD_HEIGHT / 2, "#00ffff", "Striker"));
    if (this.isDuo && this.p2IsBot) {
      this.players.push(new Player(2, this, WORLD_WIDTH / 2 + 80, WORLD_HEIGHT / 2, "#ff66ff", "Guardian", true));
    }
    this.setupInputs();
  }

  get secondaryClass(): string {
    return this.players[1]?.className || '';
  }

  setPrimaryClass(className: string) {
    this.players[0] = new Player(1, this, WORLD_WIDTH / 2, WORLD_HEIGHT / 2,
      className === "Striker" ? "#00ffff" : (className === "Guardian" ? "#10b981" : "#a855f7"),
      className
    );
    if (this.isDuo && this.p2IsBot && this.players[1]) {
      const botClass = className === "Striker" ? "Guardian" : (className === "Guardian" ? "Striker" : "Striker");
      const botColor = botClass === "Striker" ? "#00ffff" : (botClass === "Guardian" ? "#10b981" : "#a855f7");
      this.players[1] = new Player(2, this, WORLD_WIDTH / 2 + 80, WORLD_HEIGHT / 2, "#ff66ff", botClass, true);
    }
  }

  setupInputs() {
    window.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();
      this.keys[key] = true;
      if (key === "r") this.players[0]?.reload();
    });
    window.addEventListener("keyup", (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });

    this.canvas.addEventListener("mousemove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) * (CANVAS_WIDTH / rect.width) + this.camera.x;
      this.mouse.y = (e.clientY - rect.top) * (CANVAS_HEIGHT / rect.height) + this.camera.y;
    });

    this.canvas.addEventListener("mousedown", () => this.mouse.down = true);
    this.canvas.addEventListener("mouseup", () => this.mouse.down = false);
  }

  addCombo() {
    this.combo++;
    this.comboTimer = 2.5;
  }

  setVirtualMove(x: number, y: number) {
    this.virtualInput.move = { x, y };
  }

  setVirtualAim(x: number, y: number, firing: boolean) {
    this.virtualInput.aim = { x, y };
    this.virtualInput.firing = firing;
  }

  playerReload() {
    this.players[0].reload();
  }

  playerDodge() {
    this.players[0].useAbility();
  }

  addShake(amt: number) {
    this.shake = Math.min(25, this.shake + amt);
  }

  addParticle(p: Particle) {
    this.particles.push(p);
  }

  addPowerUp(p: PowerUp) {
    this.powerUps.push(p);
  }

  start() {
    this.running = true;
    this.isDying = false;
    this.deathTimer = 0;
    this.lastTime = performance.now();
    this.requestFrame();
    this.prepareWave();
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
    this.lastTime = performance.now();
    this.requestFrame();
  }

  stop() {
    this.running = false;
  }

  setIsMuted(muted: boolean) {
    this.audio.muted = muted;
  }

  applyPerk(perk: Perk) {
    if (this.activePlayerForPerk) {
      perk.apply(this.activePlayerForPerk);
      this.activePlayerForPerk = null;
    }
    this.resume();
  }

  autoApplyPerk(player: Player) {
    const perks = player.className === "Striker" ? STRIKER_PERKS : (player.className === "Guardian" ? GUARDIAN_PERKS : WRAITH_PERKS);
    perks[Math.floor(Math.random() * perks.length)].apply(player);
  }

  nukeAllEnemies() {
    this.enemies.forEach(e => e.takeDamage(100000));
    this.addShake(15);
    this.playSound("explosion");
  }

  requestFrame() {
    if (this.running && !this.paused) {
      requestAnimationFrame((t) => this.loop(t));
    }
  }

  prepareWave() {
    this.enemiesToSpawn = 15 + this.wave * 12;
    this.spawnedThisWave = 0;
  }

  spawnEnemy() {
    const side = Math.floor(Math.random() * 4);
    let x, y;
    if (side === 0) { x = Math.random() * WORLD_WIDTH; y = -80; }
    else if (side === 1) { x = WORLD_WIDTH + 80; y = Math.random() * WORLD_HEIGHT; }
    else if (side === 2) { x = Math.random() * WORLD_WIDTH; y = WORLD_HEIGHT + 80; }
    else { x = -80; y = Math.random() * WORLD_HEIGHT; }

    let type = "basic";
    const r = Math.random();
    if (r < 0.12) type = "kamikaze";
    else if (r < 0.22) type = "shielded";
    else if (this.wave > 2 && r < 0.45) type = "fast";
    else if (this.wave > 4 && r > 0.7) type = "tank";
    else if (this.wave % 3 === 0 && r > 0.88) type = "behemoth";

    this.enemies.push(new Enemy(this, x, y, type, 1 + (this.wave - 1) * 0.28));
    this.spawnedThisWave++;
  }

  loop(time: number) {
    if (!this.running || this.paused) return;

    const dt = (time - this.lastTime) / 1000;
    this.lastTime = time;

    this.update(dt);
    this.draw();

    this.onStateUpdate({
      score: this.score,
      wave: this.wave,
      players: this.players.map(p => ({ ...p, weaponName: p.weaponType })),
    });

    this.requestFrame();
  }

  update(dt: number) {
    if (this.isDying) {
      this.deathTimer += dt;
      this.addShake(4);
      if (Math.random() < 0.3) {
        const rx = this.players[0].x + (Math.random() - 0.5) * CANVAS_WIDTH;
        const ry = this.players[0].y + (Math.random() - 0.5) * CANVAS_HEIGHT;
        for (let i = 0; i < 10; i++) {
          this.addParticle(new Particle(rx, ry, Math.random() * Math.PI * 2, 1, "#ff3300", 1.5));
        }
      }
      if (this.deathTimer >= 3) {
        this.running = false;
        this.onGameOver({ score: this.score, wave: this.wave });
      }
      return;
    }

    if (this.isMobile && this.virtualInput.firing) {
      const p = this.players[0];
      const nearest = p.getNearestEnemy(this.enemies);
      if (nearest) {
        const dist = Math.hypot(nearest.x - p.x, nearest.y - p.y);
        if (dist < 400) {
          const targetAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
          const currentAngle = Math.atan2(this.virtualInput.aim.y, this.virtualInput.aim.x);
          let diff = targetAngle - currentAngle;
          while (diff < -Math.PI) diff += Math.PI * 2;
          while (diff > Math.PI) diff -= Math.PI * 2;
          if (Math.abs(diff) < 0.6) {
            p.rotation = targetAngle;
          }
        }
      }
    }

    this.shake = Math.max(0, this.shake - dt * 65);
    this.comboTimer = Math.max(0, this.comboTimer - dt);
    if (this.comboTimer <= 0) this.combo = 0;

    let targetX: number, targetY: number;
    if (this.isDuo && this.players.length > 1) {
      targetX = (this.players[0].x + this.players[1].x) / 2 - CANVAS_WIDTH / 2;
      targetY = (this.players[0].y + this.players[1].y) / 2 - CANVAS_HEIGHT / 2;
    } else {
      targetX = this.players[0].x - CANVAS_WIDTH / 2;
      targetY = this.players[0].y - CANVAS_HEIGHT / 2;
    }
    this.camera.x += (targetX - this.camera.x) * 0.1;
    this.camera.y += (targetY - this.camera.y) * 0.1;
    this.camera.x = Math.max(0, Math.min(WORLD_WIDTH - CANVAS_WIDTH, this.camera.x));
    this.camera.y = Math.max(0, Math.min(WORLD_HEIGHT - CANVAS_HEIGHT, this.camera.y));

    this.players.forEach(p => p.update(dt, this.keys, this.mouse, this.virtualInput, this.enemies));

    this.spawnTimer += dt;
    const spawnRate = Math.max(0.08, 0.75 - this.wave * 0.05);
    if (this.spawnedThisWave < this.enemiesToSpawn && this.spawnTimer > spawnRate) {
      this.spawnEnemy();
      this.spawnTimer = 0;
    } else if (this.enemies.length === 0 && this.spawnedThisWave >= this.enemiesToSpawn) {
      this.wave++;
      this.prepareWave();
    }

    this.bullets.forEach(b => b.update(dt));
    this.enemyBullets.forEach(b => {
      b.update(dt);
      this.players.forEach(p => {
        if (p.hp > 0 && b.checkCollision(p)) {
          p.takeDamage(15);
          b.dead = true;
        }
      });
    });

    this.powerUps.forEach(p => p.update(dt, this.players));

    this.enemies.forEach(e => {
      e.update(dt, this.players);
      this.bullets.forEach(b => {
        if (b.checkCollision(e)) {
          e.takeDamage(b.damage);
          if (b.isVoid) e.slowFactor = 0.3;
          if (b.isExplosive) {
            this.addShake(5);
            this.playSound("explosion");
            for (let i = 0; i < 25; i++) {
              this.addParticle(new Particle(b.x, b.y, Math.random() * Math.PI * 2, 0.6, "#ff4400", 1.2));
            }
            this.enemies.forEach(oe => {
              if (Math.hypot(oe.x - b.x, oe.y - b.y) < 90) oe.takeDamage(b.damage * 0.6);
            });
            b.dead = true;
          }
          if (!b.piercing) b.dead = true;
        }
      });
    });

    this.particles.forEach(p => p.update(dt));

    this.bullets = this.bullets.filter(b => !b.dead);
    this.enemyBullets = this.enemyBullets.filter(b => !b.dead);
    this.enemies = this.enemies.filter(e => !e.dead);
    this.powerUps = this.powerUps.filter(p => !p.dead);
    this.particles = this.particles.filter(p => p.life > 0);

    if (this.players.every(p => p.hp <= 0)) {
      this.triggerDeathSequence();
    }
  }

  triggerDeathSequence() {
    if (this.isDying) return;
    this.isDying = true;
    this.deathTimer = 0;
    this.playSound("death");
    this.addShake(15);
    this.players.forEach(p => {
      for (let i = 0; i < 180; i++) {
        this.addParticle(new Particle(p.x, p.y, Math.random() * Math.PI * 2, 3.5, p.color, 4));
      }
    });
  }

  draw() {
    this.ctx.save();
    const s = this.isDying ? (8 + Math.sin(this.deathTimer * 20) * 5) : this.shake;
    if (s > 0) {
      this.ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    }

    this.ctx.fillStyle = "#050510";
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    this.ctx.save();
    this.ctx.translate(-this.camera.x, -this.camera.y);

    this.ctx.strokeStyle = this.isDying ? "rgba(255,0,0,0.1)" : "rgba(0,255,255,0.05)";
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    for (let x = 0; x < WORLD_WIDTH; x += 40) {
      this.ctx.moveTo(x, 0); this.ctx.lineTo(x, WORLD_HEIGHT);
    }
    for (let y = 0; y < WORLD_HEIGHT; y += 40) {
      this.ctx.moveTo(0, y); this.ctx.lineTo(WORLD_WIDTH, y);
    }
    this.ctx.stroke();

    this.ctx.strokeStyle = "rgba(0,255,255,0.2)";
    this.ctx.lineWidth = 4;
    this.ctx.strokeRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.powerUps.forEach(p => p.draw(this.ctx));
    this.particles.forEach(p => p.draw(this.ctx));
    this.enemies.forEach(e => e.draw(this.ctx));
    this.bullets.forEach(b => b.draw(this.ctx));
    this.enemyBullets.forEach(b => b.draw(this.ctx));
    this.players.forEach(p => p.draw(this.ctx));

    this.ctx.restore();

    if (this.combo > 1) {
      this.ctx.fillStyle = "#fff";
      this.ctx.font = "bold 24px Inter";
      this.ctx.textAlign = "left";
      this.ctx.fillText(`${this.comboLabel} x${this.combo}`, 30, CANVAS_HEIGHT - 30);
    }

    this.ctx.restore();
  }

  triggerLevelUp(player: Player) {
    this.activePlayerForPerk = player;
    this.paused = true;
    const perks = player.className === "Striker" ? STRIKER_PERKS : (player.className === "Guardian" ? GUARDIAN_PERKS : WRAITH_PERKS);
    const selection = [...perks].sort(() => 0.5 - Math.random()).slice(0, 4);
    this.onLevelUp(selection);
  }

  addBullet(b: Bullet) {
    this.bullets.push(b);
  }

  addEnemyBullet(b: EnemyBullet) {
    this.enemyBullets.push(b);
  }

  addScore(amt: number) {
    this.score += amt * (1 + this.combo * 0.1);
  }

  playSound(type: string) {
    this.audio.play(type);
  }
}
