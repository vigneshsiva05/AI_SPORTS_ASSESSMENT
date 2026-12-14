
import React from 'react';
import { AthleteProfile, AnalysisState, EvaluationResult, SportConfig, HistoryRecord, TalentCategory } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  profile: AthleteProfile;
  analysis: AnalysisState;
  evaluation: EvaluationResult;
  selectedSport: SportConfig | null;
  history: HistoryRecord[];
}

const ProfileSidebar: React.FC<Props> = ({ isOpen, onClose, profile, analysis, evaluation, selectedSport, history }) => {
  const getCatColor = (cat: TalentCategory) => {
    switch(cat) {
      case TalentCategory.ELITE: return 'text-amber-400';
      case TalentCategory.ADVANCED: return 'text-blue-400';
      case TalentCategory.EMERGING: return 'text-green-400';
      default: return 'text-white/40';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md animate-in fade-in duration-500" 
        onClick={onClose}
      />
      
      {/* Drawer */}
      <aside className="relative w-full max-w-[24rem] h-full glass border-l border-white/20 p-10 overflow-y-auto animate-in slide-in-from-right duration-500 shadow-2xl">
        <div className="flex justify-between items-center mb-10">
          <h4 className="font-syncopate text-[10px] font-black uppercase tracking-[0.4em] text-blue-400">BIOMETRIC_PROFILE</h4>
          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-all font-black"
          >
            ✕
          </button>
        </div>

        <div className="space-y-12">
          {/* Athlete Identity */}
          <div className="relative p-8 rounded-[2.5rem] bg-gradient-to-br from-white/10 to-transparent border border-white/10 text-center">
            <div className="relative inline-block mb-6">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-blue-500 to-pink-500 p-[2px] mx-auto">
                <div className="w-full h-full bg-black rounded-3xl flex items-center justify-center font-syncopate font-black text-4xl text-white italic">
                  {profile.name[0]}
                </div>
              </div>
              <div className="absolute -top-3 -right-3 bg-blue-500 text-[9px] font-black px-3 py-1.5 rounded-xl shadow-lg shadow-blue-500/40 uppercase">PRO_NODE</div>
            </div>
            
            <h3 className="font-syncopate font-black text-2xl text-white leading-none tracking-tighter uppercase italic">{profile.name}</h3>
            <p className="text-[10px] text-blue-400 mt-3 uppercase font-black tracking-[0.3em]">{profile.district} // Sector_{profile.state.slice(0,3)}</p>
            
            <div className="grid grid-cols-2 gap-4 mt-8">
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-[9px] font-black text-white/30 uppercase block mb-1">CHRONO</span>
                <span className="text-lg font-syncopate font-black text-white">{profile.age}</span>
              </div>
              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                <span className="text-[9px] font-black text-white/30 uppercase block mb-1">MASS</span>
                <span className="text-lg font-syncopate font-black text-white">{profile.weight}<span className="text-xs opacity-30 ml-1">KG</span></span>
              </div>
            </div>
          </div>

          {/* Core Analytics HUD */}
          <div className="space-y-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-[1px] flex-1 bg-white/10"></div>
              <h4 className="font-syncopate text-[9px] font-black uppercase tracking-[0.4em] text-white/20">Telemetry</h4>
              <div className="h-[1px] flex-1 bg-white/10"></div>
            </div>
            
            <HudBar label="Biomechanical" val={evaluation.physicalScore} color="from-blue-400 to-blue-600" />
            <HudBar label="Cognitive" val={evaluation.mentalScore} color="from-pink-500 to-purple-600" />
            <HudBar label="Credentials" val={evaluation.certificateScore} color="from-green-400 to-emerald-600" />

            <div className="mt-10 p-8 rounded-[2rem] bg-blue-500/10 border border-blue-500/20 text-center relative overflow-hidden group">
               <p className="text-[10px] font-black uppercase tracking-[0.5em] text-blue-400/60 mb-3 relative">AGGREGATE_VAL</p>
               <div className="text-7xl font-syncopate font-black text-white neon-text-blue relative mb-3 italic tracking-tighter">{evaluation.finalScore.toFixed(1)}</div>
               <div className={`text-[12px] font-syncopate font-black uppercase tracking-widest ${getCatColor(evaluation.category)} relative`}>
                  {evaluation.category}
               </div>
            </div>
          </div>

          {/* History Log */}
          <div>
            <h4 className="font-syncopate text-[9px] font-black uppercase tracking-[0.4em] text-white/20 mb-6">LOG_HISTORY</h4>
            <div className="space-y-4">
              {history.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-white/10 rounded-[2rem]">
                  <p className="text-[9px] text-white/20 uppercase font-black tracking-widest italic animate-pulse">Waiting for telemetry...</p>
                </div>
              ) : (
                history.map((record, idx) => (
                  <div key={idx} className="bg-white/5 p-5 rounded-[1.5rem] flex items-center justify-between border border-white/5 hover:border-blue-500/30 transition-all">
                     <div>
                       <p className="text-[10px] font-syncopate font-black text-white uppercase italic">{record.sportName}</p>
                       <p className="text-[8px] text-white/30 font-black mt-1 tracking-widest">{record.date}</p>
                     </div>
                     <div className="text-right">
                       <p className="text-xl font-syncopate font-black text-blue-400 italic">{record.score.toFixed(0)}</p>
                       <p className={`text-[8px] font-black uppercase tracking-tighter ${getCatColor(record.category)}`}>{record.category}</p>
                     </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};

const HudBar = ({ label, val, color }: { label: string, val: number, color: string }) => (
  <div>
    <div className="flex justify-between text-[9px] font-syncopate font-black uppercase tracking-[0.3em] mb-2 text-white/40">
      <span>{label}</span>
      <span className="text-white">{val.toFixed(1)}%</span>
    </div>
    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden p-[1px] border border-white/10">
      <div 
        className={`h-full bg-gradient-to-r ${color} rounded-full transition-all duration-1000 shadow-[0_0_10px_rgba(255,255,255,0.2)]`}
        style={{ width: `${val}%` }}
      />
    </div>
  </div>
);

export default ProfileSidebar;
