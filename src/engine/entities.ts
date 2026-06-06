import { SPRITE_MAP, TILE_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT } from "../constants";

export class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;

  constructor(x: number, y: number, angle: number, life: number, color: string, speedMult: number = 1) {
    this.x = x;
    this.y = y;
    this.life = life;
    this.maxLife = life;
    this.color = color;
    const speed = (Math.random() * 200 + 100) * speedMult;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
  }

  update(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, 4, 4);
    ctx.globalAlpha = 1;
  }
}

export class Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  piercing: boolean;
  color: string;
  size: number;
  isExplosive: boolean;
  isBouncing: boolean;
  isVoid: boolean;
  dead: boolean = false;
  life: number = 1;
  bounced: boolean = false;

  constructor(x: number, y: number, angle: number, damage: number, piercing: boolean, color: string, speed: number = 950, size: number = 3, isExplosive: boolean = false, isBouncing: boolean = false, isVoid: boolean = false) {
    this.x = x;
    this.y = y;
    this.damage = damage;
    this.piercing = piercing;
    this.color = color;
    this.size = size;
    this.isExplosive = isExplosive;
    this.isBouncing = isBouncing;
    this.isVoid = isVoid;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
  }

  update(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;

    if (this.isBouncing && !this.bounced) {
      if (this.x < 0 || this.x > WORLD_WIDTH) {
        this.vx *= -1;
        this.bounced = true;
      }
      if (this.y < 0 || this.y > WORLD_HEIGHT) {
        this.vy *= -1;
        this.bounced = true;
      }
    }

    if (this.life <= 0) this.dead = true;
  }

  checkCollision(target: any) {
    return Math.hypot(this.x - target.x, this.y - target.y) < 20 + this.size;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = this.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

export class EnemyBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  dead: boolean = false;
  life: number = 2.8;

  constructor(x: number, y: number, angle: number) {
    this.x = x;
    this.y = y;
    this.vx = Math.cos(angle) * 320;
    this.vy = Math.sin(angle) * 320;
  }

  update(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
    if (this.life <= 0) this.dead = true;
  }

  checkCollision(player: any) {
    if (player.className === "Guardian" && player.abilityActive && Math.hypot(this.x - player.x, this.y - player.y) < 65) {
      this.vx *= -1.5;
      this.vy *= -1.5;
      this.life = 1;
      return false;
    }
    return Math.hypot(this.x - player.x, this.y - player.y) < 18;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#ff3300";
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#ff3300";
    ctx.beginPath();
    ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

export class PowerUp {
  x: number;
  y: number;
  type: "HEALTH" | "DMG" | "RATE" | "NUCLEAR";
  dead: boolean = false;

  constructor(x: number, y: number, type: "HEALTH" | "DMG" | "RATE" | "NUCLEAR") {
    this.x = x;
    this.y = y;
    this.type = type;
  }

  update(dt: number, players: any[]) {
    players.forEach(p => {
      if (p.hp > 0 && Math.hypot(p.x - this.x, p.y - this.y) < 30) {
        if (this.type === "HEALTH") p.hp = Math.min(p.maxHp, p.hp + 60);
        if (this.type === "DMG") p.damageBoostTimer = 6;
        if (this.type === "RATE") p.rateBoostTimer = 6;
        if (this.type === "NUCLEAR") p.engine.nukeAllEnemies();
        this.dead = true;
      }
    });
  }

  draw(ctx: CanvasRenderingContext2D) {
    let color = "#00ff00";
    if (this.type === "DMG") color = "#ff0000";
    if (this.type === "RATE") color = "#ffff00";
    if (this.type === "NUCLEAR") color = "#ff00ff";

    ctx.fillStyle = color;
    ctx.shadowBlur = 15;
    ctx.shadowColor = color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px Inter";
    ctx.textAlign = "center";
    ctx.fillText(this.type[0], this.x, this.y + 5);
  }
}
