import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, Perk, CANVAS_WIDTH, CANVAS_HEIGHT } from './constants';
import { GameEngine } from './engine';
import { useLanguage } from './i18n/LanguageContext';
import { TranslationKey, Language } from './i18n/translations';
import { saveScore, getLeaderboard } from './engine/leaderboard';

const classKeyMap: Record<string, TranslationKey> = {
  Striker: 'classStriker',
  Guardian: 'classGuardian',
  'Cyber-Wraith': 'classWraith',
};

const perkKeyMap: Record<string, { nameKey: TranslationKey; descKey: TranslationKey }> = {
  'Gatling Engine': { nameKey: 'perkGatling', descKey: 'descGatling' },
  'Blade Launcher': { nameKey: 'perkBlade', descKey: 'descBlade' },
  'Tesla Coil': { nameKey: 'perkTesla', descKey: 'descTesla' },
  'Adrenaline': { nameKey: 'perkAdrenaline', descKey: 'descAdrenaline' },
  'Ricochet': { nameKey: 'perkRicochet', descKey: 'descRicochet' },
  'Critical Overdrive': { nameKey: 'perkCritical', descKey: 'descCritical' },
  'Orbital Strike': { nameKey: 'perkOrbital', descKey: 'descOrbital' },
  'Void Beam': { nameKey: 'perkVoid', descKey: 'descVoid' },
  'Hellfire': { nameKey: 'perkHellfire', descKey: 'descHellfire' },
  'Nano-Regen': { nameKey: 'perkNanoRegen', descKey: 'descNanoRegen' },
  'Reactive Spikes': { nameKey: 'perkSpikes', descKey: 'descSpikes' },
  'Heavy Munitions': { nameKey: 'perkMunitions', descKey: 'descMunitions' },
  'Phase Mastery': { nameKey: 'perkPhase', descKey: 'descPhase' },
  'Lifesteal Aura': { nameKey: 'perkLifesteal', descKey: 'descLifesteal' },
  'Void Singularity': { nameKey: 'perkSingularity', descKey: 'descSingularity' },
};

const weaponKeyMap: Record<string, TranslationKey> = {
  RIFLE: 'weaponRIFLE', PLASMA: 'weaponPLASMA', SHOTGUN: 'weaponSHOTGUN',
  CANNON: 'weaponCANNON', GATLING: 'weaponGATLING', SNIPER: 'weaponSNIPER',
  TESLA: 'weaponTESLA', FLAME: 'weaponFLAME', MISSILE: 'weaponMISSILE',
  BLADE: 'weaponBLADE', ORBITAL: 'weaponORBITAL', VOID: 'weaponVOID',
};

const HUD = ({ state, onPause }: { state: any, onPause: () => void }) => {
  const { t } = useLanguage();
  if (!state?.players?.[0]) return null;
  return (
    <div className="absolute inset-0 pointer-events-none z-10 p-6" dir="ltr">
      <div className="flex justify-between items-start">
        <div className="flex gap-8">
          {state.players.map((p: any, i: number) => (
            <div key={p.id} className="flex flex-col gap-1">
              <div className="flex items-end gap-2">
                <span className="font-black text-xs text-cyan-400">
                  {t(classKeyMap[p.className] || 'classStriker')} • <span className="text-white">{t(weaponKeyMap[p.weaponName] || 'weaponRIFLE')}</span>
                </span>
                <span className="text-[9px] text-zinc-500 font-bold">LVL {p.level}</span>
              </div>
              <div className="w-40 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div className="h-full transition-all duration-300 bg-cyan-500 rounded-full" style={{ width: `${(p.hp / p.maxHp) * 100}%` }} />
              </div>
              <div className="flex gap-3 mt-0.5">
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase mr-1">{t('ammo')}:</span>
                  <span className={`text-xs font-black ${p.isReloading ? 'text-amber-500 animate-pulse' : 'text-white'}`}>
                    {p.isReloading ? t('reload') : `${p.ammo}/${p.maxAmmo}`}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase mr-1">{t('ability')}:</span>
                  <span className={`text-xs font-black ${p.abilityCooldown > 0 ? 'text-zinc-600' : 'text-orange-400'}`}>
                    {p.abilityCooldown > 0 ? `${Math.ceil(p.abilityCooldown)}S` : t('ready')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-end">
          <button onClick={onPause} className="pointer-events-auto w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center hover:bg-white/10 transition-all active:scale-90 mb-4">
            <div className="flex gap-1"><div className="w-1.5 h-5 bg-white rounded-full" /><div className="w-1.5 h-5 bg-white rounded-full" /></div>
          </button>
          <div className="bg-black/60 backdrop-blur-md px-6 py-3 rounded-2xl border border-white/10 text-right">
            <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-1">{t('wave')} {state.wave}</div>
            <div className="text-3xl font-black text-white tabular-nums leading-none">{state.score.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PerkSelect = ({ perks, onSelect }: { perks: Perk[], onSelect: (p: Perk) => void }) => {
  const { t } = useLanguage();
  return (
    <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 z-50 animate-in fade-in zoom-in duration-300">
      <h2 className="text-lg md:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 mb-4 drop-shadow-[0_0_8px_rgba(234,179,8,0.4)] italic uppercase tracking-wider">
        {t('augmentation')}
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full max-w-[480px]">
        {perks.map((perk, i) => {
          const keys = perkKeyMap[perk.name];
          return (
            <button key={i} onClick={() => onSelect(perk)} className="group relative p-3 bg-zinc-900 border border-zinc-700 hover:border-yellow-500/50 rounded-xl transition-all duration-200 text-left overflow-hidden hover:bg-zinc-800 active:scale-95 shadow-lg flex items-center gap-3">
              <div className="w-10 h-10 flex-shrink-0 bg-zinc-800 rounded-lg flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                {perk.icon || '🛠️'}
              </div>
              <div className="relative z-10 flex-1 min-w-0">
                <h3 className="text-xs font-bold text-yellow-400 leading-tight truncate">{keys ? t(keys.nameKey) : perk.name}</h3>
                <p className="text-zinc-500 text-[9px] leading-tight mt-0.5 truncate">{keys ? t(keys.descKey) : perk.desc}</p>
              </div>
              <div className="absolute top-1/2 -right-4 -translate-y-1/2 opacity-[0.05] group-hover:opacity-[0.1] transition-opacity">
                <svg className="w-10 h-10 text-yellow-400" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14H11V21L20 10H13Z" /></svg>
              </div>
            </button>
          );
        })}
      </div>
      <p className="mt-4 text-zinc-600 text-[7px] md:text-[8px] font-bold tracking-[0.2em] uppercase">{t('upgradePrompt')}</p>
    </div>
  );
};

const LangButton: React.FC<{ value: Language; current: Language; label: string; onSelect: (l: Language) => void }> = ({ value, current, label, onSelect }) => (
  <button onClick={() => onSelect(value)} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${current === value ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50' : 'bg-zinc-800/50 text-zinc-500 border border-transparent hover:text-zinc-300'}`}>
    {label}
  </button>
);

const MenuOverlay = ({ type, score, wave, mobileUI, onToggleMobileUI, onToggleFullScreen, onAction, onOpenLeaderboard, onMainMenu, lastClass, lastMode }: any) => {
  const { t, lang, setLang, isRTL } = useLanguage();
  const isStart = type === 'start';
  const [selectedClass, setSelectedClass] = useState(lastClass || 'Striker');

  const classes = [
    { name: 'Striker', color: 'text-cyan-400', descKey: 'classStrikerDesc' as TranslationKey },
    { name: 'Guardian', color: 'text-emerald-400', descKey: 'classGuardianDesc' as TranslationKey },
    { name: 'Cyber-Wraith', color: 'text-purple-400', descKey: 'classWraithDesc' as TranslationKey }
  ];

  const langs: { lang: Language; label: string }[] = [
    { lang: 'en', label: 'EN' }, { lang: 'tr', label: 'TR' }, { lang: 'ar', label: 'AR' },
  ];

  return (
    <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-4 md:p-8 z-50 overflow-y-auto" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="animate-pulse">
        <h1 className={`text-3xl md:text-7xl font-black tracking-tighter ${isStart ? 'text-cyan-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.5)]' : 'text-rose-500 drop-shadow-[0_0_20px_rgba(244,63,94,0.5)]'}`}>
          {isStart ? t('gameTitle') : t('missionFailed')}
        </h1>
        <p className="text-[8px] md:text-[10px] font-bold tracking-[0.5em] text-zinc-500 mt-1 uppercase">{t('gameSubtitle')}</p>
      </div>

      <div className="flex gap-2 mt-4 mb-3">
        {langs.map(l => (<LangButton key={l.lang} value={l.lang} current={lang} label={l.label} onSelect={setLang} />))}
      </div>

      {isStart && (
        <div className="flex flex-col gap-3 w-full max-w-md mt-2">
          <div className="text-[9px] md:text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t('selectOperative')}</div>
          <div className="flex gap-2">
            {classes.map(c => (
              <button key={c.name} onClick={() => setSelectedClass(c.name)} className={`flex-1 py-2 rounded-xl border-2 transition-all ${selectedClass === c.name ? `bg-zinc-800 border-white/40 ${c.color}` : 'bg-zinc-900/50 border-white/5 text-zinc-600'}`}>
                <div className="text-[11px] md:text-xs font-black uppercase">{t(classKeyMap[c.name] as TranslationKey)}</div>
              </button>
            ))}
          </div>
          <p className="text-[9px] md:text-[10px] text-zinc-400 font-medium italic h-3">{t(classes.find(c => c.name === selectedClass)?.descKey || 'classStrikerDesc')}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-3 mt-5">
        {isStart ? (
          <>
            <button onClick={() => onAction(selectedClass, 'solo')} className="group relative px-6 md:px-8 py-4 bg-zinc-900 border-2 border-cyan-500/50 rounded-2xl transition-all hover:scale-105 active:scale-95 overflow-hidden">
              <div className="relative z-10">
                <span className="block text-lg md:text-xl font-black text-cyan-400 uppercase">{t('soloMission')}</span>
                <span className="text-[9px] md:text-[10px] text-zinc-500 font-bold uppercase">{t('singleOperative')}</span>
              </div>
              <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <button onClick={() => onAction(selectedClass, 'duoBot')} className="group relative px-6 md:px-8 py-4 bg-zinc-900 border-2 border-purple-500/50 rounded-2xl transition-all hover:scale-105 active:scale-95 overflow-hidden">
              <div className="relative z-10">
                <span className="block text-lg md:text-xl font-black text-purple-400 uppercase">{t('duoBotMission')}</span>
                <span className="text-[9px] md:text-[10px] text-zinc-500 font-bold uppercase">{t('duoBotDesc')}</span>
              </div>
              <div className="absolute inset-0 bg-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </>
        ) : (
          <>
            <button onClick={() => onAction(lastClass, lastMode)} className="group relative px-6 md:px-8 py-4 bg-zinc-900 border-2 border-emerald-500/50 rounded-2xl transition-all hover:scale-105 active:scale-95 overflow-hidden">
              <div className="relative z-10">
                <span className="block text-lg md:text-xl font-black text-emerald-400 uppercase">{t('playAgain')}</span>
                <span className="text-[9px] md:text-[10px] text-zinc-500 font-bold uppercase">{lastMode === 'duoBot' ? t('modeDuoBot') : t('modeSolo')}</span>
              </div>
              <div className="absolute inset-0 bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <button onClick={onMainMenu} className="group relative px-6 md:px-8 py-4 bg-zinc-900 border-2 border-zinc-600/50 rounded-2xl transition-all hover:scale-105 active:scale-95 overflow-hidden">
              <div className="relative z-10">
                <span className="block text-lg md:text-xl font-black text-zinc-400 uppercase">{t('mainMenu')}</span>
              </div>
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </>
        )}
      </div>

      {!isStart && (
        <div className="space-y-2 mt-5 bg-zinc-900/50 p-5 rounded-3xl border border-white/5">
          <p className="text-lg md:text-xl font-bold text-orange-400 uppercase tracking-widest">{t('waveReached', { wave })}</p>
          <p className="text-3xl md:text-5xl font-black text-white">{score?.toLocaleString()}</p>
          <p className="text-zinc-500 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] mt-1">{t('combatEval')}</p>
        </div>
      )}

      {isStart && (
        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="bg-zinc-900/30 p-3 rounded-xl border border-white/5 max-w-sm text-zinc-500 text-[8px] md:text-[9px] font-medium leading-relaxed uppercase tracking-wider">
            <p>{t('controlsInfo')}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[9px] md:text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{t('mobileUI')}</span>
            <button onClick={onToggleMobileUI} className={`w-10 h-5 rounded-full transition-colors relative ${mobileUI ? 'bg-cyan-500' : 'bg-zinc-700'}`}>
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${mobileUI ? 'left-5' : 'left-0.5'}`} />
            </button>
          </div>
          {mobileUI && (
            <button onClick={onToggleFullScreen} className="px-5 py-1.5 bg-zinc-800 border border-white/10 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-widest hover:bg-zinc-700 transition-all">
              {t('toggleFullScreen')}
            </button>
          )}
          <button onClick={onOpenLeaderboard} className="px-5 py-1.5 bg-yellow-900/20 border border-yellow-500/30 rounded-xl text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-yellow-400 hover:bg-yellow-800/30 transition-all active:scale-95">
            {t('leaderboard')}
          </button>
        </div>
      )}
    </div>
  );
};

const PauseMenu = ({ isMuted, onToggleMute, onResume, onQuit }: any) => {
  const { t } = useLanguage();
  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-lg flex flex-col items-center justify-center z-[60] animate-in fade-in duration-300">
      <div className="mb-12 text-center">
        <h2 className="text-4xl font-black text-cyan-400 tracking-[0.2em] uppercase italic">{t('systemPaused')}</h2>
        <div className="h-1 w-24 bg-cyan-500 mx-auto mt-2 rounded-full shadow-[0_0_10px_#22d3ee]" />
      </div>
      <div className="flex flex-col gap-4 w-64">
        <button onClick={onResume} className="py-4 bg-zinc-900 border border-white/10 rounded-2xl font-black text-white hover:bg-zinc-800 hover:border-cyan-500/50 transition-all active:scale-95">{t('resumeMission')}</button>
        <button onClick={onToggleMute} className="py-4 bg-zinc-900 border border-white/10 rounded-2xl font-black text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all active:scale-95 flex items-center justify-center gap-2">
          {isMuted ? <><span className="text-rose-500">OFF</span> {t('sound')}</> : <><span className="text-emerald-500">ON</span> {t('sound')}</>}
        </button>
        <button onClick={onQuit} className="py-4 border border-zinc-800 rounded-2xl font-black text-zinc-600 hover:text-rose-400 hover:border-rose-400/30 transition-all active:scale-95">{t('abortToMenu')}</button>
      </div>
      <div className="mt-12 text-[10px] font-bold text-zinc-500 uppercase tracking-widest animate-pulse">{t('strategicWaiting')}</div>
    </div>
  );
};

const MobileControls = ({ engine, visible }: { engine: GameEngine | null, visible: boolean }) => {
  const { t } = useLanguage();
  const [movePos, setMovePos] = useState({ x: 0, y: 0 });
  const [aimPos, setAimPos] = useState({ x: 0, y: 0 });
  const [isFiring, setIsFiring] = useState(false);
  const moveRef = useRef<HTMLDivElement>(null);
  const aimRef = useRef<HTMLDivElement>(null);

  const handlePointer = useCallback((e: React.PointerEvent, type: 'move' | 'aim') => {
    if (!engine || !visible) return;
    const ref = type === 'move' ? moveRef.current : aimRef.current;
    if (!ref) return;
    const rect = ref.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    const maxDist = rect.width * 0.45;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(maxDist, dist);
    const angle = Math.atan2(dy, dx);
    const x = Math.cos(angle) * clampedDist;
    const y = Math.sin(angle) * clampedDist;
    if (type === 'move') {
      setMovePos({ x, y });
      engine.setVirtualMove(x / maxDist, y / maxDist);
    } else {
      setAimPos({ x, y });
      const deadzone = maxDist * 0.15;
      const firing = dist > deadzone;
      engine.setVirtualAim(x / maxDist, y / maxDist, firing);
      setIsFiring(firing);
    }
  }, [engine, visible]);

  const startPointer = (e: React.PointerEvent, type: 'move' | 'aim') => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    handlePointer(e, type);
    if (window.navigator.vibrate) window.navigator.vibrate(10);
  };

  const endPointer = useCallback((e: React.PointerEvent, type: 'move' | 'aim') => {
    if (engine) {
      if (type === 'move') { setMovePos({ x: 0, y: 0 }); engine.setVirtualMove(0, 0); }
      else { setAimPos({ x: 0, y: 0 }); engine.setVirtualAim(0, 0, false); setIsFiring(false); }
    }
  }, [engine]);

  if (!visible) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 select-none overflow-hidden touch-none">
      <div className="absolute bottom-[10%] left-[8%] flex items-center justify-center">
        <div ref={moveRef} className="pointer-events-auto w-40 h-40 md:w-48 md:h-48 rounded-full bg-black/60 border-2 border-cyan-500/20 flex items-center justify-center backdrop-blur-xl relative shadow-[0_0_20px_rgba(34,211,238,0.15)] active:border-cyan-500/40 transition-colors"
          onPointerDown={(e) => startPointer(e, 'move')} onPointerMove={(e) => handlePointer(e, 'move')} onPointerUp={(e) => endPointer(e, 'move')} onPointerCancel={(e) => endPointer(e, 'move')} style={{ touchAction: 'none' }}>
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 border-2 border-white/50 shadow-[0_0_25px_rgba(34,211,238,0.6)] pointer-events-none" style={{ transform: `translate(${movePos.x}px, ${movePos.y}px)` }} />
          <div className="absolute inset-0 flex items-center justify-center opacity-30 text-white text-[11px] font-black tracking-widest pointer-events-none select-none italic">MOVE</div>
        </div>
      </div>
      <div className="absolute bottom-[10%] right-[8%] flex flex-col items-end gap-6">
        <div className="flex gap-4">
          <button className="pointer-events-auto w-18 h-18 rounded-full bg-zinc-800/90 border-2 border-white/20 flex items-center justify-center backdrop-blur-md text-white font-black active:scale-90 active:bg-zinc-700 active:border-white/40 transition-all shadow-xl"
            onPointerDown={(e) => { e.preventDefault(); engine?.playerReload(); }}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
          <button className="pointer-events-auto w-28 h-18 rounded-3xl bg-orange-500/30 border-2 border-orange-500/50 flex items-center justify-center backdrop-blur-md text-orange-300 font-black text-xs active:scale-90 active:bg-orange-500/70 active:border-orange-400 transition-all shadow-2xl uppercase italic tracking-widest"
            onPointerDown={(e) => { e.preventDefault(); engine?.playerDodge(); }}> {t('ability')} </button>
        </div>
        <div ref={aimRef} className={`pointer-events-auto w-48 h-48 md:w-56 md:h-56 rounded-full bg-black/60 border-2 flex items-center justify-center backdrop-blur-xl relative transition-all duration-200 ${isFiring ? 'border-rose-500/80 bg-rose-950/30 shadow-[0_0_30px_rgba(244,63,94,0.3)]' : 'border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)]'}`}
          onPointerDown={(e) => startPointer(e, 'aim')} onPointerMove={(e) => handlePointer(e, 'aim')} onPointerUp={(e) => endPointer(e, 'aim')} onPointerCancel={(e) => endPointer(e, 'aim')} style={{ touchAction: 'none' }}>
          <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 border-2 border-white/50 shadow-[0_0_35px_rgba(244,63,94,0.7)] transition-transform duration-75 pointer-events-none ${isFiring ? 'scale-110' : ''}`} style={{ transform: `translate(${aimPos.x}px, ${aimPos.y}px)` }} />
          <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity ${isFiring ? 'opacity-30' : 'opacity-50'} text-rose-400 text-[11px] font-black uppercase tracking-[0.25em] select-none italic`}>{isFiring ? 'FIRING' : 'AIM'}</div>
        </div>
      </div>
    </div>
  );
};

const LeaderboardScreen = ({ onBack }: { onBack: () => void }) => {
  const { t } = useLanguage();
  const [board, setBoard] = useState(() => getLeaderboard());

  return (
    <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center text-center p-4 md:p-8 z-50 overflow-y-auto">
      <h2 className="text-2xl md:text-4xl font-black text-yellow-400 tracking-[0.15em] uppercase italic mt-4 mb-6 drop-shadow-[0_0_10px_rgba(234,179,8,0.4)]">{t('leaderboard')}</h2>
      {board.length === 0 ? (
        <p className="text-zinc-500 text-sm mt-10">{t('leaderboardEmpty')}</p>
      ) : (
        <div className="w-full max-w-[500px] overflow-x-auto">
          <table className="w-full text-left text-[9px] md:text-[11px]">
            <thead>
              <tr className="text-zinc-500 uppercase tracking-widest border-b border-white/10">
                <th className="py-2 pr-2 font-bold">#</th>
                <th className="py-2 pr-2 font-bold">{t('leaderboardName')}</th>
                <th className="py-2 pr-2 font-bold text-right">{t('leaderboardScore')}</th>
                <th className="py-2 pr-2 font-bold text-right">{t('leaderboardWave')}</th>
                <th className="py-2 pr-2 font-bold text-center">{t('leaderboardMode')}</th>
              </tr>
            </thead>
            <tbody>
              {board.map((entry, i) => (
                <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="py-2 pr-2 text-zinc-600 font-bold">{i + 1}</td>
                  <td className="py-2 pr-2 text-white font-bold truncate max-w-[100px]">{entry.name}</td>
                  <td className="py-2 pr-2 text-right text-cyan-400 font-black tabular-nums">{entry.score.toLocaleString()}</td>
                  <td className="py-2 pr-2 text-right text-orange-400 font-bold">{entry.wave}</td>
                  <td className="py-2 text-center text-zinc-400 text-[8px] md:text-[10px]">{entry.mode === 'duoBot' ? t('modeDuoBot') : t('modeSolo')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-8 flex gap-4">
        <button onClick={onBack} className="px-6 py-3 bg-zinc-800 border border-white/10 rounded-xl font-black text-sm hover:bg-zinc-700 transition-all active:scale-95">{t('leaderboardBack')}</button>
      </div>
    </div>
  );
};

export default function App() {
  const { t, isRTL } = useLanguage();
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [gameData, setGameData] = useState<any>(null);
  const [availablePerks, setAvailablePerks] = useState<Perk[]>([]);
  const [isTouch, setIsTouch] = useState(false);
  const [mobileUI, setMobileUI] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const playerNameRef = useRef<string>(sessionStorage.getItem('pixelSiegePlayerName') || '');
  const gameModeRef = useRef<'solo' | 'duoBot'>('solo');
  const lastClassNameRef = useRef<string>('Striker');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  useEffect(() => {
    const checkTouch = () => {
      const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia("(pointer: coarse)").matches;
      setIsTouch(touch);
      if (touch) setMobileUI(true);
    };
    checkTouch();
    window.addEventListener('resize', checkTouch);
    const preventDefault = (e: any) => { if (isTouch || mobileUI) e.preventDefault(); };
    document.addEventListener('contextmenu', preventDefault);
    return () => { window.removeEventListener('resize', checkTouch); document.removeEventListener('contextmenu', preventDefault); };
  }, [isTouch, mobileUI]);

  const handleLevelUp = useCallback((perks: Perk[]) => {
    setAvailablePerks(perks);
    setGameState(GameState.PERK_SELECT);
  }, []);

  const handleGameOver = useCallback((stats: any) => {
    setGameData(stats);
    setGameState(GameState.GAME_OVER);
    const currentBoard = getLeaderboard();
    const isTop10 = currentBoard.length < 10 || stats.score > (currentBoard[currentBoard.length - 1]?.score || 0);
    if (isTop10 && stats.score > 0) {
      let savedName = playerNameRef.current || sessionStorage.getItem('pixelSiegePlayerName');
      if (!savedName) {
        const name = prompt('Enter your name:') || 'Player';
        playerNameRef.current = name;
        sessionStorage.setItem('pixelSiegePlayerName', name);
        savedName = name;
      }
      saveScore({ name: savedName, score: stats.score, wave: stats.wave, mode: gameModeRef.current, date: new Date().toLocaleDateString() });
    }
  }, []);

  const startGame = (className?: string, mode: 'solo' | 'duoBot' = 'solo') => {
    if (!canvasRef.current) return;
    gameModeRef.current = mode;
    if (className) lastClassNameRef.current = className;
    const engine = new GameEngine(
      canvasRef.current,
      (state) => setGameData({ ...state }),
      handleLevelUp,
      handleGameOver,
      isTouch || mobileUI,
      mode === 'duoBot',
      mode === 'duoBot',
    );
    engine.setPrimaryClass(lastClassNameRef.current);
    engine.comboLabel = t('combo');
    engineRef.current = engine;
    engine.setIsMuted(isMuted);
    engine.start();
    setGameState(GameState.PLAYING);
  };

  const togglePause = () => {
    if (gameState === GameState.PLAYING) { engineRef.current?.pause(); setGameState(GameState.PAUSED); }
    else if (gameState === GameState.PAUSED) { engineRef.current?.resume(); setGameState(GameState.PLAYING); }
  };

  const toggleMute = () => { const n = !isMuted; setIsMuted(n); engineRef.current?.setIsMuted(n); };
  const quitToMenu = () => { engineRef.current?.stop(); setGameState(GameState.START); setGameData(null); };
  const selectPerk = (perk: Perk) => { if (engineRef.current) { engineRef.current.applyPerk(perk); setGameState(GameState.PLAYING); } };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) { document.documentElement.requestFullscreen().catch(() => {}); }
    else { document.exitFullscreen(); }
  };

  const isMobile = isTouch || mobileUI;

  return (
    <div className="relative w-full h-[100dvh] flex items-center justify-center bg-zinc-950 overflow-hidden text-white select-none touch-none font-sans" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900 via-transparent to-transparent" />
      </div>
      <div className={`relative ${isMobile ? 'w-full h-full flex flex-col items-center justify-center' : 'max-w-[95vw] max-h-[95vh] aspect-[4/3] rounded-xl border-4 border-cyan-500/20 shadow-[0_0_100px_-20px_rgba(6,182,212,0.3)]'} overflow-hidden bg-black`}>
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className={`block object-contain transition-all duration-1000 w-full h-full ${gameData?.isDying ? 'blur-sm grayscale contrast-150' : ''}`} />

        {gameData?.isDying && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-[40] bg-rose-950/20 backdrop-invert-[0.1]">
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]" />
            <div className="relative animate-bounce">
              <h2 className="text-4xl md:text-6xl font-black text-rose-500 tracking-[0.3em] uppercase italic drop-shadow-[0_0_15px_rgba(244,63,94,0.8)] text-center">{t('fatalError')}</h2>
              <div className="absolute -inset-1 bg-rose-500 opacity-20 blur-xl animate-pulse" />
            </div>
            <div className="mt-4 px-6 py-2 bg-black border border-rose-500/50 text-rose-500 font-mono text-xs uppercase tracking-[0.2em] animate-pulse">{t('signalLost')}</div>
          </div>
        )}

        {gameData && (gameState === GameState.PLAYING || gameState === GameState.PAUSED) && !gameData.isDying && (
          <HUD state={gameData} onPause={togglePause} />
        )}

        {gameState === GameState.START && (
          <MenuOverlay type="start" onAction={startGame} mobileUI={mobileUI} onToggleMobileUI={() => setMobileUI(!mobileUI)} onToggleFullScreen={toggleFullScreen} onOpenLeaderboard={() => setGameState(GameState.LEADERBOARD)} />
        )}

        {gameState === GameState.LEADERBOARD && (
          <LeaderboardScreen onBack={() => setGameState(GameState.START)} />
        )}

        {gameState === GameState.PAUSED && (
          <PauseMenu isMuted={isMuted} onToggleMute={toggleMute} onResume={togglePause} onQuit={quitToMenu} />
        )}

        {gameState === GameState.GAME_OVER && gameData && (
          <MenuOverlay type="gameover" score={gameData.score} wave={gameData.wave} onAction={startGame} onMainMenu={quitToMenu} lastClass={lastClassNameRef.current} lastMode={gameModeRef.current} onToggleFullScreen={toggleFullScreen} mobileUI={mobileUI} onToggleMobileUI={() => setMobileUI(!mobileUI)} />
        )}

        {gameState === GameState.PERK_SELECT && (
          <PerkSelect perks={availablePerks} onSelect={selectPerk} />
        )}

        {isMobile && (
          <MobileControls engine={engineRef.current} visible={gameState === GameState.PLAYING && !gameData?.isDying} />
        )}
      </div>
    </div>
  );
}
