export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const WORLD_WIDTH = 2000;
export const WORLD_HEIGHT = 1500;
export const TILE_SIZE = 32;

export const SPRITE_SHEET_B64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAACACAYAAADidU9zAAAACXBIWXMAAAsTAAALEwEAmpwYAAADs0lEQVR4nO3bS2hcVRzH8f+ZpE0XWfRRRBARfKCoKC6UumhBvBAs+ECpLrS4qChF8YGiFMWNIIpSXBQXgg8uLBREfKC4UChFfKCiD1SkTdumaZPJvS6S1OnMnZlbZ3L/X0gmZ5I795f590zuzD0DAAAAAGCO060DAHBMZlP8Fm5fC0X97GIn7L78S7h9LXT6q0X97GIn7L78S7h9LTR9z6J+drETdl/+Jdy+FnIn8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P3In8N+T4vdf6Gf/P/T77Xv677uL+tnFTth9+ZfP57t9uXUAAP7d/Af2N6U5z/z6uQAAAABJRU5ErkJggg==";

export const SPRITE_MAP = {
  PLAYER_WALK: [{x: 0, y: 0}, {x: 1, y: 0}, {x: 2, y: 0}, {x: 1, y: 0}],
  WRAITH_WALK: [{x: 0, y: 2}, {x: 1, y: 2}, {x: 2, y: 2}, {x: 1, y: 2}],
  ENEMIES: [
    {x: 0, y: 1, color: "#ff4444"},
    {x: 1, y: 1, color: "#ff00ff"},
    {x: 2, y: 1, color: "#666666"},
    {x: 0, y: 2, color: "#ffaa00"}
  ],
  SHADOW: {x: 0, y: 3}
};

export enum GameState {
  START = "START",
  PLAYING = "PLAYING",
  PAUSED = "PAUSED",
  PERK_SELECT = "PERK_SELECT",
  GAME_OVER = "GAME_OVER",
  LEADERBOARD = "LEADERBOARD"
}

export interface Perk {
  name: string;
  icon: string;
  desc: string;
  apply: (player: any) => void;
}

export const STRIKER_PERKS: Perk[] = [
  { name: "Gatling Engine", icon: "⛓️", desc: "Spin up for extreme fire rate", apply: (p) => p.setWeapon("GATLING") },
  { name: "Blade Launcher", icon: "💿", desc: "Fires piercing spinning saws", apply: (p) => p.setWeapon("BLADE") },
  { name: "Tesla Coil", icon: "⚡", desc: "Arcing electricity between targets", apply: (p) => p.setWeapon("TESLA") },
  { name: "Adrenaline", icon: "💉", desc: "Killing enemies grants 2s speed boost", apply: (p) => p.adrenaline = true },
  { name: "Ricochet", icon: "🔄", desc: "Bullets bounce off walls once", apply: (p) => p.bouncing = true },
  { name: "Critical Overdrive", icon: "💥", desc: "20% chance for triple damage", apply: (p) => p.critChance += 0.2 },
];

export const GUARDIAN_PERKS: Perk[] = [
  { name: "Orbital Strike", icon: "🛰️", desc: "Projectiles circle around you", apply: (p) => p.setWeapon("ORBITAL") },
  { name: "Void Beam", icon: "🌌", desc: "Slowing continuous dark energy", apply: (p) => p.setWeapon("VOID") },
  { name: "Hellfire", icon: "🚀", desc: "Explosive long-range missiles", apply: (p) => p.setWeapon("MISSILE") },
  { name: "Nano-Regen", icon: "🩹", desc: "Passive HP regeneration (2HP/s)", apply: (p) => p.regen = true },
  { name: "Reactive Spikes", icon: "🌵", desc: "Touch damage to enemies", apply: (p) => p.thorns = true },
  { name: "Heavy Munitions", icon: "📦", desc: "Double damage, half fire rate", apply: (p) => { p.damage *= 2; p.fireRate *= 2; } },
];

export const WRAITH_PERKS: Perk[] = [
  { name: "Phase Mastery", icon: "👻", desc: "Ability cooldown reduced by 40%", apply: (p) => p.abilityCooldownMax *= 0.6 },
  { name: "Lifesteal Aura", icon: "🦇", desc: "Heal from damage dealt", apply: (p) => p.vampire = true },
  { name: "Void Singularity", icon: "🌀", desc: "Bullets pull enemies in", apply: (p) => p.pullEffect = true },
];
