import { SPRITE_MAP, TILE_SIZE, CANVAS_WIDTH, CANVAS_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT } from "../constants";
import { Bullet, Particle } from "./entities";

export class Player {
  id: number;
  engine: any;
  x: number;
  y: number;
  color: string;
  isBot: boolean;
  hp: number = 100;
  maxHp: number = 100;
  speed: number = 160;
  fireRate: number = 0.2;
  damage: number = 15;
  ammo: number = 30;
  maxAmmo: number = 30;
  reloadTime: number = 1.2;
  isReloading: boolean = false;
  piercing: boolean = false;
  xp: number = 0;
  xpToLevel: number = 100;
  level: number = 1;
  weaponType: string = "RIFLE";
  abilityCooldown: number = 0;
  abilityCooldownMax: number = 12;
  abilityActive: boolean = false;
  vampire: boolean = false;
  bouncing: boolean = false;
  thorns: boolean = false;
  critChance: number = 0.05;
  regen: boolean = false;
  adrenaline: boolean = false;
  adrenalineTimer: number = 0;
  damageBoostTimer: number = 0;
  rateBoostTimer: number = 0;
  lastShot: number = 0;
  reloadStart: number = 0;
  rotation: number = 0;
  muzzleRecoil: number = 0;
  hitFlash: number = 0;
  regenTimer: number = 0;
  walkFrame: number = 0;
  walkTime: number = 0;
  className: string;

  constructor(id: number, engine: any, x: number, y: number, color: string, className: string = "Striker", isBot: boolean = false) {
    this.id = id;
    this.engine = engine;
    this.x = x;
    this.y = y;
    this.color = color;
    this.isBot = isBot;
    this.className = className;

    if (className === "Striker") {
      this.maxHp = 200; this.hp = 200;
      this.speed = 210; this.damage = 40; this.fireRate = 0.16;
    } else if (className === "Guardian") {
      this.maxHp = 500; this.hp = 500;
      this.speed = 140; this.damage = 30; this.maxAmmo = 120; this.ammo = 120;
    } else {
      this.className = "Cyber-Wraith";
      this.maxHp = 150; this.hp = 150;
      this.speed = 260; this.damage = 25; this.weaponType = "VOID"; this.ammo = 1000;
    }
  }

  setWeapon(type: string) {
    this.weaponType = type;
    this.piercing = false;
    switch (type) {
      case "PLASMA": this.fireRate = 0.07; this.damage = 22; this.maxAmmo = 180; break;
      case "SHOTGUN": this.fireRate = 0.6; this.damage = 30; this.maxAmmo = 25; break;
      case "CANNON": this.fireRate = 0.75; this.damage = 140; this.piercing = true; this.maxAmmo = 15; break;
      case "GATLING": this.fireRate = 0.04; this.damage = 15; this.maxAmmo = 300; break;
      case "RIFLE": this.fireRate = 0.18; this.damage = 40; this.maxAmmo = 50; break;
      case "SNIPER": this.fireRate = 1.1; this.damage = 450; this.piercing = true; this.maxAmmo = 6; break;
      case "TESLA": this.fireRate = 0.28; this.damage = 50; this.maxAmmo = 40; break;
      case "FLAME": this.fireRate = 0.03; this.damage = 18; this.maxAmmo = 250; break;
      case "MISSILE": this.fireRate = 1.3; this.damage = 200; this.maxAmmo = 10; break;
      case "BLADE": this.fireRate = 0.4; this.damage = 80; this.piercing = true; this.maxAmmo = 20; break;
      case "ORBITAL": this.fireRate = 0.5; this.damage = 60; this.maxAmmo = 30; break;
      case "VOID": this.fireRate = 0.05; this.damage = 12; this.maxAmmo = 1000; break;
    }
    this.ammo = this.maxAmmo;
    this.engine.playSound("level");
  }

  addXP(amount: number) {
    this.xp += amount;
    if (this.xp >= this.xpToLevel) {
      this.level++;
      this.xp -= this.xpToLevel;
      this.xpToLevel = Math.floor(this.xpToLevel * 1.6);
      this.engine.playSound("level");
      if (this.isBot) {
        this.engine.autoApplyPerk(this);
      } else {
        this.engine.triggerLevelUp(this);
      }
    }
  }

  update(dt: number, keys: any, mouse: any, virtual: any, enemies: any[]) {
    if (this.hp <= 0) return;

    this.hitFlash = Math.max(0, this.hitFlash - dt);
    this.abilityCooldown = Math.max(0, this.abilityCooldown - dt);
    this.muzzleRecoil = Math.max(0, this.muzzleRecoil - dt * 100);
    this.damageBoostTimer = Math.max(0, this.damageBoostTimer - dt);
    this.rateBoostTimer = Math.max(0, this.rateBoostTimer - dt);
    this.adrenalineTimer = Math.max(0, this.adrenalineTimer - dt);

    if (this.regen) {
      this.regenTimer += dt;
      if (this.regenTimer >= 1) {
        this.hp = Math.min(this.maxHp, this.hp + 2);
        this.regenTimer = 0;
      }
    }

    let moveX = 0;
    let moveY = 0;
    let firing = false;

    if (this.isBot) {
      const nearest = this.getNearestEnemy(enemies);
      if (nearest) {
        const dist = Math.hypot(nearest.x - this.x, nearest.y - this.y);
        this.rotation = Math.atan2(nearest.y - this.y, nearest.x - this.x);
        if (dist > 220) {
          moveX = Math.cos(this.rotation);
          moveY = Math.sin(this.rotation);
        } else if (dist < 130) {
          moveX = -Math.cos(this.rotation);
          moveY = -Math.sin(this.rotation);
        } else {
          moveX = Math.cos(this.rotation + Math.PI / 2);
          moveY = Math.sin(this.rotation + Math.PI / 2);
        }
        firing = dist < 550 && !this.isReloading;
        if (this.abilityCooldown <= 0 && dist < 180) this.useAbility();
      }
      if (this.ammo === 0) this.reload();
    } else {
      moveX = virtual.move.x;
      moveY = virtual.move.y;
      if (moveX === 0 && moveY === 0) {
        if (keys.w) moveY -= 1;
        if (keys.s) moveY += 1;
        if (keys.a) moveX -= 1;
        if (keys.d) moveX += 1;
      }

      if (virtual.firing) {
        this.rotation = Math.atan2(virtual.aim.y, virtual.aim.x);
      } else {
        this.rotation = Math.atan2(mouse.y - this.y, mouse.x - this.x);
      }

      firing = virtual.firing || mouse.down;
      if (keys[" "] || keys.shift) this.useAbility();
    }

    if (moveX !== 0 || moveY !== 0) {
      this.walkTime += dt * this.speed * 0.05;
      this.walkFrame = Math.floor(this.walkTime) % 4;
    } else {
      this.walkFrame = 0;
    }

    if (this.ammo === 0 && !this.isReloading) this.reload();

    if (moveX !== 0 && moveY !== 0) {
      moveX *= 0.707;
      moveY *= 0.707;
    }

    const adrenalineMult = this.adrenalineTimer > 0 ? 1.5 : 1;
    const abilityMult = (this.abilityActive && (this.className === "Striker" || this.className === "Cyber-Wraith") ? 3.5 : 1) * adrenalineMult;
    const gatlingSlow = (this.weaponType === "GATLING" && firing && !this.isReloading) ? 0.4 : 1;

    this.x += moveX * this.speed * abilityMult * gatlingSlow * dt;
    this.y += moveY * this.speed * abilityMult * gatlingSlow * dt;

    this.x = Math.max(20, Math.min(WORLD_WIDTH - 20, this.x));
    this.y = Math.max(20, Math.min(WORLD_HEIGHT - 20, this.y));

    if (this.isReloading && performance.now() - this.reloadStart > this.reloadTime * 1000) {
      this.ammo = this.maxAmmo;
      this.isReloading = false;
    }

    this.lastShot += dt;
    const currentFireRate = this.rateBoostTimer > 0 ? this.fireRate * 0.5 : this.fireRate;

    if (firing && !this.isReloading && this.lastShot >= currentFireRate && this.ammo > 0) {
      this.shoot();
    }
  }

  useAbility() {
    if (this.abilityCooldown > 0) return;
    this.abilityActive = true;
    this.abilityCooldown = this.abilityCooldownMax;

    const duration = this.className === "Guardian" ? 6.5 : (this.className === "Cyber-Wraith" ? 1.5 : 0.35);
    setTimeout(() => { this.abilityActive = false; }, duration * 1000);

    this.engine.playSound("ability");

    if (this.className === "Striker" || this.className === "Cyber-Wraith") {
      for (let i = 0; i < 20; i++) {
        this.engine.addParticle(new Particle(this.x, this.y, Math.random() * Math.PI * 2, 0.6, this.color, 3));
      }
    } else {
      this.engine.addShake(12);
      for (let i = 0; i < 35; i++) {
        this.engine.addParticle(new Particle(this.x, this.y, Math.random() * Math.PI * 2, 1, "#10b981", 2.5));
      }
    }
  }

  shoot() {
    const muzzle = this.getMuzzlePos();
    const color = this.weaponType === "PLASMA" ? "#00fbff" : (this.weaponType === "TESLA" ? "#aaffff" : (this.weaponType === "FLAME" ? "#ff6600" : (this.weaponType === "VOID" ? "#5500aa" : this.color)));
    let dmg = this.damageBoostTimer > 0 ? this.damage * 2.2 : this.damage;

    if (Math.random() < this.critChance) {
      dmg *= 3;
      this.engine.addParticle(new Particle(this.x, this.y, this.rotation, 0.5, "#ffffff", 2));
    }

    if (this.weaponType === "SHOTGUN") {
      for (let i = -2; i <= 2; i++) {
        const angle = this.rotation + i * 0.16;
        this.engine.addBullet(new Bullet(muzzle.x, muzzle.y, angle, dmg, false, color, 850, 3, false, this.bouncing));
      }
    } else if (this.weaponType === "CANNON") {
      this.engine.addBullet(new Bullet(muzzle.x, muzzle.y, this.rotation, dmg, true, "#ffaa00", 700, 10, false, this.bouncing));
      this.engine.addShake(7);
    } else if (this.weaponType === "MISSILE") {
      this.engine.addBullet(new Bullet(muzzle.x, muzzle.y, this.rotation, dmg, false, "#ff3300", 500, 12, true, false));
      this.engine.addShake(9);
    } else if (this.weaponType === "SNIPER") {
      this.engine.addBullet(new Bullet(muzzle.x, muzzle.y, this.rotation, dmg, true, "#ffffff", 2200, 3, false, false));
      this.engine.addShake(15);
    } else if (this.weaponType === "BLADE") {
      this.engine.addBullet(new Bullet(muzzle.x, muzzle.y, this.rotation, dmg, true, "#94a3b8", 600, 15, false, true));
    } else if (this.weaponType === "VOID") {
      this.engine.addBullet(new Bullet(muzzle.x, muzzle.y, this.rotation, dmg, true, color, 1400, 8, false, false, true));
    } else if (this.weaponType === "ORBITAL") {
      const b = new Bullet(this.x, this.y, this.rotation, dmg, true, "#fbbf24", 400, 8, false, false);
      const start = Date.now();
      const baseAngle = this.rotation;
      const self = this;
      b.update = (dt) => {
        const elapsed = (Date.now() - start) / 1000;
        const radius = 60 + elapsed * 20;
        const angle = baseAngle + elapsed * 8;
        b.x = self.x + Math.cos(angle) * radius;
        b.y = self.y + Math.sin(angle) * radius;
        if (elapsed > 4) b.dead = true;
      };
      this.engine.addBullet(b);
    } else {
      this.engine.addBullet(new Bullet(muzzle.x, muzzle.y, this.rotation, dmg, this.piercing, color, 950, (this.weaponType === "PLASMA" || this.weaponType === "FLAME" ? 4 : 3), false, this.bouncing));
      this.engine.addShake(2);
    }

    this.ammo--;
    this.lastShot = 0;
    this.muzzleRecoil = 14;
    this.engine.playSound("shoot");

    for (let i = 0; i < 3; i++) {
      this.engine.addParticle(new Particle(muzzle.x, muzzle.y, this.rotation + (Math.random() - 0.5) * 0.5, 0.2, "#ffffff", 1.2));
    }
  }

  getMuzzlePos() {
    const offset = (this.className === "Guardian" ? 24 : 20) - this.muzzleRecoil;
    return {
      x: this.x + Math.cos(this.rotation) * offset,
      y: this.y + Math.sin(this.rotation) * offset
    };
  }

  reload() {
    if (!this.isReloading && this.ammo < this.maxAmmo) {
      this.isReloading = true;
      this.reloadStart = performance.now();
    }
  }

  takeDamage(amount: number) {
    if (this.abilityActive && (this.className === "Striker" || this.className === "Cyber-Wraith")) return;
    this.hp -= amount;
    this.hitFlash = 0.12;
    this.engine.addShake(5);
    if (this.hp <= 0) {
      this.hp = 0;
      this.engine.playSound("death");
    } else {
      this.engine.playSound("hit");
    }
  }

  getNearestEnemy(enemies: any[]) {
    if (enemies.length === 0) return null;
    let nearest = enemies[0];
    let minDist = Math.hypot(enemies[0].x - this.x, enemies[0].y - this.y);
    enemies.forEach(e => {
      const d = Math.hypot(e.x - this.x, e.y - this.y);
      if (d < minDist) {
        minDist = d;
        nearest = e;
      }
    });
    return nearest;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.hp <= 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);

    const hasSprites = this.engine.spriteSheet.complete && this.engine.spriteSheet.naturalWidth > 0;

    if (this.className === "Cyber-Wraith" && this.abilityActive) {
      ctx.globalAlpha = 0.5 + Math.sin(Date.now() * 0.02) * 0.2;
    }

    if (hasSprites) {
      ctx.globalAlpha = 0.3;
      ctx.drawImage(this.engine.spriteSheet, SPRITE_MAP.SHADOW.x * TILE_SIZE, SPRITE_MAP.SHADOW.y * TILE_SIZE, TILE_SIZE, TILE_SIZE, -24, 0, 48, 48);
      ctx.globalAlpha = 1;
    }

    if (this.className === "Guardian" && this.abilityActive) {
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(16, 185, 129, 0.1)";
      ctx.fill();
    }

    const color = this.hitFlash > 0 ? "#ffffff" : this.color;
    if (this.hitFlash > 0) {
      ctx.filter = "brightness(3) contrast(2)";
    }

    if (hasSprites) {
      const walk = (this.className === "Cyber-Wraith" ? SPRITE_MAP.WRAITH_WALK : SPRITE_MAP.PLAYER_WALK)[this.walkFrame];
      ctx.save();
      if (Math.abs(this.rotation) > Math.PI / 2) ctx.scale(-1, 1);
      ctx.drawImage(this.engine.spriteSheet, walk.x * TILE_SIZE, walk.y * TILE_SIZE, TILE_SIZE, TILE_SIZE, -24, -24, 48, 48);
      ctx.restore();
    } else {
      ctx.fillStyle = color;
      ctx.fillRect(-12, -12, 24, 24);
    }

    // Gun
    ctx.save();
    ctx.rotate(this.rotation);
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1;
    let gunLen = (this.className === "Guardian" ? 24 : 20) - this.muzzleRecoil;
    if (this.weaponType === "CANNON" || this.weaponType === "SNIPER" || this.weaponType === "GATLING") gunLen += 12;

    if (this.weaponType === "SHOTGUN" || this.weaponType === "MISSILE" || this.weaponType === "BLADE") {
      ctx.fillRect(0, -7, gunLen, 14);
      ctx.strokeRect(0, -7, gunLen, 14);
    } else {
      ctx.fillRect(0, -4, gunLen, 8);
      ctx.strokeRect(0, -4, gunLen, 8);
    }

    // Muzzle flash area
    ctx.fillStyle = color;
    ctx.fillRect(gunLen - 2, -6, 6, 12);

    ctx.restore();
    ctx.restore();
  }
}
