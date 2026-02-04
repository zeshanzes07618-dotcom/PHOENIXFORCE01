
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Power,
  Trophy,
  ShieldCheck,
} from 'lucide-react';
import { Player, Match, CombatLog, View, AppState } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import UpcomingBattles from './components/UpcomingBattles';
import CombatLogs from './components/CombatLogs';
import Settings from './components/Settings';
import EntryScreen from './components/EntryScreen';

const STORAGE_KEY = 'PHOENIX_FORCE_DATA_V2';

const INITIAL_STATE: AppState = {
  clanName: 'PHOENIX FORCE',
  players: [
    { id: 1, name: 'PHOENIX_ONE', kills: 420, matches: 85, photo: null },
    { id: 2, name: 'NEON_RIFT', kills: 385, matches: 82, photo: null },
    { id: 3, name: 'CYBER_WOLF', kills: 510, matches: 90, photo: null },
    { id: 4, name: 'GLITCH_KING', kills: 320, matches: 78, photo: null },
  ],
  matches: [
    { id: '1', opponent: 'SQUAD ALPHA', date: '2024-06-15', time: '19:00', format: 'SQUAD' },
    { id: '2', opponent: 'VOID RAIDERS', date: '2024-06-18', time: '21:00', format: 'DUO' },
  ],
  logs: [
    { id: '101', date: '2024-06-01', opponent: 'TITAN SQUAD', result: 'VICTORY', score: '24-12' },
    { id: '102', date: '2024-05-28', opponent: 'RENEGADES', result: 'DEFEAT', score: '08-15' },
  ]
};

const App: React.FC = () => {
  const [isEntered, setIsEntered] = useState(false);
  const [activeView, setActiveView] = useState<View>('DASHBOARD');
  const [ripples, setRipples] = useState<{ id: number, x: number, y: number }[]>([]);
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const handleGlobalClick = (e: React.MouseEvent) => {
    const ripple = {
      id: Date.now(),
      x: e.clientX,
      y: e.clientY
    };
    setRipples(prev => [...prev, ripple]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== ripple.id));
    }, 600);
  };

  const updateClanName = (name: string) => {
    setState(prev => ({ ...prev, clanName: name }));
  };

  const updatePlayerStats = (id: number, killsDelta: number, matchesDelta: number) => {
    setState(prev => ({
      ...prev,
      players: prev.players.map(p => 
        p.id === id ? { ...p, kills: p.kills + killsDelta, matches: p.matches + matchesDelta } : p
      )
    }));
  };

  const updatePlayerPhoto = (id: number, photoUrl: string) => {
    setState(prev => ({
      ...prev,
      players: prev.players.map(p => p.id === id ? { ...p, photo: photoUrl } : p)
    }));
  };

  const addPlayer = (name: string) => {
    const newPlayer: Player = {
      id: Date.now(),
      name,
      kills: 0,
      matches: 0,
      photo: null
    };
    setState(prev => ({
      ...prev,
      players: [...prev.players, newPlayer]
    }));
  };

  const addMatch = (match: Omit<Match, 'id'>) => {
    setState(prev => ({
      ...prev,
      matches: [{ ...match, id: Date.now().toString() }, ...prev.matches]
    }));
  };

  const addLog = (log: Omit<CombatLog, 'id'>) => {
    setState(prev => ({
      ...prev,
      logs: [{ ...log, id: Date.now().toString() }, ...prev.logs]
    }));
  };

  const handlePowerOff = () => {
    setIsEntered(false);
    setActiveView('DASHBOARD');
  };

  if (!isEntered) {
    return <EntryScreen onEnter={() => setIsEntered(true)} />;
  }

  return (
    <div 
      className="min-h-screen flex bg-[#050505] text-slate-200 selection:bg-purple-500 selection:text-white relative overflow-hidden cursor-crosshair"
      onMouseDown={handleGlobalClick}
    >
      <AnimatePresence>
        {ripples.map(ripple => (
          <motion.div
            key={ripple.id}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            style={{ 
              position: 'fixed', 
              left: ripple.x - 10, 
              top: ripple.y - 10, 
              width: 20, 
              height: 20, 
              borderRadius: '50%', 
              border: '1px solid rgba(168,85,247,0.5)', 
              zIndex: 999, 
              pointerEvents: 'none' 
            }}
          />
        ))}
      </AnimatePresence>

      <div className="fixed inset-0 pointer-events-none z-0 opacity-20 bg-[radial-gradient(circle_at_var(--x,_50%)_var(--y,_50%),_#a855f7_0%,_transparent_50%)]" 
           style={{ '--x': '50%', '--y': '50%' } as any}
           onMouseMove={(e) => {
             const { clientX, clientY } = e;
             document.documentElement.style.setProperty('--x', `${clientX}px`);
             document.documentElement.style.setProperty('--y', `${clientY}px`);
           }}
      />

      <Sidebar 
        activeView={activeView} 
        setActiveView={setActiveView} 
        clanName={state.clanName}
      />

      <main className="flex-1 overflow-y-auto relative z-10 custom-scrollbar">
        <header className="p-8 pb-4 flex justify-between items-center sticky top-0 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5 z-30">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl font-gaming font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-purple-500 via-white to-cyan-400 uppercase neon-text-purple">
              {state.clanName}
            </h1>
            <p className="text-[10px] text-slate-500 font-gaming font-black tracking-[0.4em] mt-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e] animate-pulse" /> SYSTEM_ONLINE // SECURE_ACCESS
            </p>
          </motion.div>
          <div className="flex gap-6 items-center">
            <div className="hidden lg:flex flex-col items-end">
               <span className="text-[9px] font-gaming text-slate-500 tracking-widest uppercase">Global Rank</span>
               <span className="text-sm font-gaming font-black text-cyan-400 italic">#14 WORLDWIDE</span>
            </div>
            <div className="h-10 w-[1px] bg-white/5 hidden lg:block" />
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="px-6 py-2 bg-purple-500/10 border border-purple-500/30 rounded-xl hidden md:flex items-center gap-3"
            >
              <Trophy className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-gaming font-bold tracking-widest">SEASON WIN RATE: 82%</span>
            </motion.div>
            <motion.button 
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={handlePowerOff}
              className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded-2xl hover:bg-red-500 hover:text-white transition-all duration-300 shadow-lg shadow-red-500/10"
            >
              <Power className="w-5 h-5" />
            </motion.button>
          </div>
        </header>

        <div className="p-8 md:p-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeView}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3 }}
            >
              {activeView === 'DASHBOARD' && (
                <Dashboard 
                  players={state.players} 
                  onUpdateStats={updatePlayerStats}
                  onUpdatePhoto={updatePlayerPhoto}
                  onAddPlayer={addPlayer}
                  matches={state.matches}
                />
              )}
              {activeView === 'UPCOMING' && (
                <UpcomingBattles 
                  matches={state.matches} 
                  onAddMatch={addMatch} 
                />
              )}
              {activeView === 'COMBAT_LOGS' && (
                <CombatLogs 
                  logs={state.logs} 
                  onAddLog={addLog}
                />
              )}
              {activeView === 'SETTINGS' && (
                <Settings 
                  clanName={state.clanName} 
                  onUpdateName={updateClanName} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default App;
