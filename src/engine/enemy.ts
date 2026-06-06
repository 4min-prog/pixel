import { SPRITE_MAP, TILE_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT } from "../constants";
import { Particle, EnemyBullet, PowerUp } from "./entities";

export class Enemy {
  engine: any;
  x: number;
  y: number;
  type: string;
  hp: number;
  maxHp: number;
  speed: number;
  xpValue: number;
  color: string;
  dead: boolean = false;
  shootTimer: number = 0;
  shootCooldown: number = 2;
  hitFlash: number = 0;
  touchingPlayer: boolean = false;
  slowFactor: number = 1;
  shieldHits: number = 0;
  walkFrame: number = 0;
  walkTime: number = 0;

  constructor(engine: any, x: number, y: number, type: string, difficulty: number) {
    this.engine = engine;
    this.x = x;
    this.y = y;
    this.type = type;

    let baseHp = 120;
    let baseSpeed = 100;
    let baseXP = 25;
    this.color = "#ef4444";

    if (type === "shielded") this.shieldHits = 3;

    switch (type) {
      case "fast": baseHp = 90; baseSpeed = 220; baseXP = 30; this.color = "#d946ef"; break;
      case "tank": baseHp = 650; baseSpeed = 70; baseXP = 80; this.color = "#94a3b8"; break;
      case "elite": baseHp = 450; baseSpeed = 105; baseXP = 100; this.color = "#f59e0b"; break;
      case "phantom": baseHp = 250; baseSpeed = 180; baseXP = 90; this.color = "#8b5cf6"; break;
      case "behemoth": baseHp = 3000; baseSpeed = 50; baseXP = 500; this.color = "#1e293b"; break;
      case "kamikaze": baseHp = 60; baseSpeed = 280; baseXP = 50; this.color = "#ffaa00"; break;
      case "shielded": baseHp = 150; baseSpeed = 110; baseXP = 45; this.color = "#3b82f6"; break;
    }

    const duoMult = engine.isDuo ? 1.6 : 1;
    const mobileMult = engine.isMobile ? 0.85 : 1;
    this.hp = baseHp * difficulty * duoMult;
    this.maxHp = this.hp;
    this.speed = baseSpeed * (1 + (difficulty - 1) * 0.12) * mobileMult;
    this.xpValue = baseXP;

    if (type === "elite") this.shootCooldown = Math.max(0.5, 2.2 - difficulty * 0.1);
  }

  update(dt: number, players: any[]) {
    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.slowFactor = Math.min(1, this.slowFactor + dt * 0.5);
    this.touchingPlayer = false;

    this.walkTime += dt * this.speed * 0.1;
    this.walkFrame = Math.floor(this.walkTime) % 4;

    let target = null;
    let minDist = Infinity;

    players.forEach(p => {
      if (p.hp > 0) {
        const d = Math.hypot(p.x - this.x, p.y - this.y);
        if (d < minDist) {
          minDist = d;
          target = p;
        }
      }
    });

    if (!target) return;

    if (this.type === "elite") {
      if (minDist > 250) {
        this.x += (target.x - this.x) / minDist * this.speed * this.slowFactor * dt;
        this.y += (target.y - this.y) / minDist * this.speed * this.slowFactor * dt;
      }
      this.shootTimer += dt;
      if (this.shootTimer >= this.shootCooldown) {
        this.engine.addEnemyBullet(new EnemyBullet(this.x, this.y, Math.atan2(target.y - this.y, target.x - this.x)));
        this.shootTimer = 0;
      }
    } else {
      const stopDist = this.type === "kamikaze" ? 5 : 20;
      if (minDist > stopDist) {
        this.x += (target.x - this.x) / minDist * this.speed * this.slowFactor * dt;
        this.y += (target.y - this.y) / minDist * this.speed * this.slowFactor * dt;
      } else {
        if (this.type === "kamikaze") {
          target.takeDamage(60);
          this.takeDamage(100000);
        } else {
          target.takeDamage(50 * dt);
          if (target.thorns) this.takeDamage(150 * dt);
          this.touchingPlayer = true;
        }
      }
    }
  }

  takeDamage(amount: number) {
    if (this.shieldHits > 0) {
      this.shieldHits--;
      this.hitFlash = 0.1;
      this.engine.playSound("hit");
      return;
    }

    this.hp -= amount;
    this.hitFlash = 0.08;
    this.engine.playSound("hit");

    if (this.hp <= 0) {
      this.dead = true;
      this.engine.addCombo();
      this.engine.playSound("explosion");

      for (let i = 0; i < 30; i++) {
        this.engine.addParticle(new Particle(this.x, this.y, Math.random() * Math.PI * 2, 1.5, this.color, 2));
      }

      this.engine.players.forEach((p: any) => {
        if (p.hp > 0) {
          p.addXP(this.xpValue);
          if (p.vampire) p.hp = Math.min(p.maxHp, p.hp + 3);
          if (p.adrenaline) p.adrenalineTimer = 2;
        }
      });

      this.engine.addScore(this.xpValue);

      if (Math.random() < 0.18) {
        const types: ("HEALTH" | "DMG" | "RATE" | "NUCLEAR")[] = ["HEALTH", "DMG", "RATE", "NUCLEAR"];
        this.engine.addPowerUp(new PowerUp(this.x, this.y, types[Math.floor(Math.random() * types.length)]));
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);

    const hasSprites = this.engine.spriteSheet.complete && this.engine.spriteSheet.naturalWidth > 0;

    if (hasSprites) {
      ctx.globalAlpha = 0.3;
      ctx.drawImage(this.engine.spriteSheet, SPRITE_MAP.SHADOW.x * TILE_SIZE, SPRITE_MAP.SHADOW.y * TILE_SIZE, TILE_SIZE, TILE_SIZE, -20, 0, 40, 40);
      ctx.globalAlpha = 1;
    }

    if (this.hitFlash > 0) {
      ctx.filter = "brightness(3) contrast(2)";
    }

    const enemyIndex = ["basic", "fast", "tank", "elite", "phantom", "behemoth", "kamikaze", "shielded"].indexOf(this.type) % SPRITE_MAP.ENEMIES.length;
    const sprite = SPRITE_MAP.ENEMIES[enemyIndex];

    if (hasSprites) {
      ctx.drawImage(this.engine.spriteSheet, (sprite.x + this.walkFrame) * TILE_SIZE, sprite.y * TILE_SIZE, TILE_SIZE, TILE_SIZE, -24, -24, 48, 48);
    } else {
      ctx.fillStyle = this.color;
      ctx.fillRect(-14, -14, 28, 28);
    }

    if (this.hp < this.maxHp) {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(-32 / 2, -32, 32, 4);
      ctx.fillStyle = this.color;
      ctx.fillRect(-32 / 2, -32, 32 * (this.hp / this.maxHp), 4);
    }

    ctx.restore();
  }
}
