
import React, { useState, useMemo } from 'react';
import { SportConfig } from '../types';

interface Props {
  sports: SportConfig[];
  onSelect: (sport: SportConfig) => void;
  onBack: () => void;
}

const SportSelection: React.FC<Props> = ({ sports, onSelect, onBack }) => {
  return (
    <div className="max-w-7xl mx-auto animate-in fade-in zoom-in-95 duration-1000 pb-20">
      <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-8 relative z-10">
        <div>
          <div className="flex items-center gap-4 mb-4">
             <div className="w-1.5 h-8 bg-blue-500 rounded-full shadow-[0_0_15px_#3b82f6]"></div>
             <h2 className="text-5xl font-syncopate font-black uppercase tracking-tighter neon-text-blue italic">SECTOR SELECTION</h2>
          </div>
          <p className="text-[10px] uppercase font-orbitron font-black tracking-[0.6em] text-white/30 ml-6">Global Evaluation Matrix // Nodes: {sports.length}</p>
        </div>
        <button onClick={onBack} className="glass px-8 py-4 rounded-2xl text-white/50 hover:text-white transition-all font-orbitron text-[10px] font-black uppercase tracking-[0.4em] group flex items-center gap-4 border border-white/5 hover:border-blue-500/50">
          <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:border-blue-500 transition-all shadow-lg">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
          </div>
          SYSTEM RESET
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-10">
        {sports.map((sport, index) => (
          /* Fix: SportCard correctly receiving props */
          <SportCard 
            key={sport.id} 
            sport={sport} 
            index={index}
            onClick={() => onSelect(sport)} 
          />
        ))}
      </div>
    </div>
  );
};

/* Fix: Define explicit interface for SportCard props */
interface SportCardProps {
  sport: SportConfig;
  onClick: () => void;
  index: number;
}

/* Fix: Explicitly type SportCard as React.FC to handle component props correctly */
const SportCard: React.FC<SportCardProps> = ({ sport, onClick, index }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <button
      onClick={onClick}
      className="group relative h-[450px] rounded-[3rem] overflow-hidden glass border-white/10 sport-card flex flex-col shadow-2xl animate-in fade-in slide-in-from-bottom-8"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Background scanline effect */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-20 bg-[length:100%_2px,3px_100%]"></div>

      {/* Sport Photo Section */}
      <div className={`h-2/3 w-full relative overflow-hidden transition-all duration-1000 bg-gradient-to-br ${sport.themeColor}`}>
        {/* Placeholder Gradient shown while loading */}
        <div className={`absolute inset-0 bg-gradient-to-br ${sport.themeColor} opacity-50 ${loaded ? 'hidden' : 'block animate-pulse'}`}></div>
        
        <img 
          src={sport.imageUrl} 
          alt={sport.name}
          onLoad={() => setLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-[2s] ease-out ${loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-125'} group-hover:scale-110 filter brightness-90 group-hover:brightness-110`}
          loading="lazy"
        />
        
        {/* Thematic Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90 group-hover:opacity-60 transition-opacity duration-700"></div>
        <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity mix-blend-overlay"></div>
        
        {/* Floating Sector Identity */}
        <div className="absolute top-8 left-8 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl glass-bright flex items-center justify-center text-4xl shadow-2xl group-hover:rotate-12 group-hover:scale-110 transition-all duration-700">
            {sport.icon}
          </div>
        </div>

        <div className="absolute bottom-6 left-8">
          <div className="flex items-center gap-2 mb-2">
             <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse shadow-[0_0_8px_#60a5fa]"></div>
             <span className="text-[9px] font-black uppercase tracking-[0.4em] text-blue-400 italic">NODE_ACTIVE</span>
          </div>
          <h3 className="text-3xl font-syncopate font-black text-white group-hover:neon-text-blue transition-all uppercase tracking-tighter italic leading-none">{sport.name}</h3>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-10 flex-1 flex flex-col justify-between bg-black/40 backdrop-blur-3xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-4">
            <p className="text-[10px] font-orbitron text-white/30 uppercase font-black tracking-[0.5em]">Sector Vectors</p>
            <span className="font-syncopate font-black text-xs text-white/60">0{sport.tasks.length}</span>
          </div>
          <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
             <div className={`h-full bg-gradient-to-r ${sport.themeColor} transition-all duration-1000 group-hover:w-full`} style={{ width: '40%' }}></div>
          </div>
        </div>
        
        <div className="flex items-center justify-between border-t border-white/5 pt-8 relative z-10">
           <div className="flex flex-col">
              <span className="text-[8px] font-orbitron font-black text-white/20 uppercase tracking-[0.2em] mb-1 italic">Protocol Identity</span>
              <span className="text-[10px] font-syncopate font-black text-white/60 group-hover:text-blue-400 transition-colors uppercase tracking-[0.2em]">INIT_EVAL_0{index + 1}</span>
           </div>
           <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-blue-600 transition-all duration-500 shadow-xl group-hover:shadow-[0_0_20px_rgba(59,130,246,0.3)] transform group-hover:translate-x-1`}>
              <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M13 7l5 5-5 5M6 7l5 5-5 5" />
              </svg>
           </div>
        </div>
        
        {/* Animated Background Text for texture */}
        <div className="absolute -bottom-4 -right-4 font-syncopate font-black text-6xl text-white/[0.02] uppercase italic select-none pointer-events-none tracking-tighter group-hover:text-white/[0.05] transition-all">
          {sport.id.slice(0,4)}
        </div>
      </div>
    </button>
  );
};

export default SportSelection;
