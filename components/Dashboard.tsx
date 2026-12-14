
import React, { useMemo, useState } from 'react';
import { AuthUser, SportConfig, AthleteProfile, AnalysisState, EvaluationResult, PhysicalTask } from '../types';
import Leaderboard from './Leaderboard';

interface Props {
  sport: SportConfig;
  profile: AthleteProfile;
  authUser: AuthUser | null;
  analysis: AnalysisState;
  finalResult: EvaluationResult;
  leaderboardVersion: number;
  onNavigate: (view: any) => void;
  onBack: () => void;
}

const Dashboard: React.FC<Props> = ({
  sport,
  profile,
  authUser,
  analysis,
  finalResult,
  leaderboardVersion,
  onNavigate,
  onBack,
}) => {
  const [disciplineRank, setDisciplineRank] = useState<number | null>(null);
  const completedSportTasks = sport.tasks.filter((t) => !!analysis.physical.tasks[t.id]);
  const isPhysicalComplete = completedSportTasks.length === sport.tasks.length;
  const isMentalComplete = analysis.mental.totalScore > 0;
  const isCertComplete = analysis.certificate.verified;

  const subMetrics = useMemo(() => {
    const tasks = sport.tasks
      .map((t) => analysis.physical.tasks[t.id])
      .filter(Boolean) as PhysicalTask[];
    
    // Calculate averages based on AI-provided scores per task
    // This ensures that even if a task is 'Push-ups', its 'speed' (RPM) is counted in the Speed Index
    const calculateAvgMetric = (metricKey: 'speedScore' | 'strengthScore' | 'staminaScore') => {
      const tasksWithMetric = tasks.filter(t => t[metricKey] !== undefined);
      return tasksWithMetric.length 
        ? tasksWithMetric.reduce((acc, t) => acc + (t[metricKey] || 0), 0) / tasksWithMetric.length 
        : 0;
    };

    return {
      strength: calculateAvgMetric('strengthScore'),
      speed: calculateAvgMetric('speedScore'),
      stamina: calculateAvgMetric('staminaScore'),
      activityCount: tasks.length
    };
  }, [analysis.physical.tasks]);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-700 pb-24">
      <div className="relative h-72 w-full rounded-[3.5rem] overflow-hidden glass border-white/10 group shadow-2xl">
        <img src={sport.imageUrl} alt={sport.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[30s] linear brightness-[0.4]" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent"></div>
        <div className="absolute inset-0 p-16 flex flex-col justify-center">
          <button onClick={onBack} className="text-blue-400 hover:text-white flex items-center gap-2 transition-all font-syncopate font-black uppercase text-[10px] tracking-[0.4em] mb-6 group/back">
            <span className="group-hover/back:-translate-x-2 transition-transform">«</span> SYSTEM_DISCONNECT
          </button>
          <h2 className="text-8xl font-syncopate font-black uppercase italic tracking-tighter neon-text-blue text-white group-hover:scale-105 transition-transform origin-left duration-700">{sport.name}</h2>
          <div className="flex items-center gap-8 mt-6">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-orbitron font-black text-white/30 uppercase tracking-[0.4em]">SYNC_STATUS:</span>
              <div className="w-32 h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                <div className="h-full bg-blue-500 shadow-[0_0_15px_#3b82f6]" style={{ width: `${(subMetrics.activityCount / sport.tasks.length) * 100}%` }}></div>
              </div>
            </div>
            <div className="w-1.5 h-1.5 bg-blue-500/40 rounded-full animate-pulse"></div>
            <span className="text-2xl drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">{sport.icon}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ModuleLink 
              title="BIOMECHANICS" 
              label="PHYSICAL_NODE" 
              icon="🏃" 
              status={isPhysicalComplete ? 'COMPLETE' : 'PENDING'}
              onClick={() => onNavigate('physical')}
              color="blue"
            />
            <ModuleLink 
              title="COGNITIVE" 
              label="MENTAL_NODE" 
              icon="🧠" 
              status={isMentalComplete ? 'COMPLETE' : 'PENDING'}
              onClick={() => onNavigate('mental')}
              color="pink"
            />
            <ModuleLink 
              title="CREDENTIALS" 
              label="AUTH_NODE" 
              icon="📜" 
              status={isCertComplete ? 'COMPLETE' : 'PENDING'}
              onClick={() => onNavigate('certificate')}
              color="green"
            />
          </div>

          <div className="glass rounded-[3rem] p-12 border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="flex justify-between items-center mb-12">
              <div>
                <h3 className="text-4xl font-syncopate font-black italic tracking-tighter flex items-center gap-5">
                  <span className="w-2.5 h-12 bg-gradient-to-b from-blue-500 to-pink-500 rounded-full shadow-[0_0_20px_rgba(59,130,246,0.5)]"/>
                  EVALUATION_MATRIX
                </h3>
                <p className="text-[10px] font-orbitron font-black text-white/20 uppercase tracking-[0.5em] mt-2 ml-8">Deterministic Data Output Layer 01</p>
              </div>
              <div className="text-right glass-bright px-8 py-4 rounded-2xl border-white/5">
                <p className="text-[10px] font-orbitron font-black text-white/40 uppercase tracking-[0.4em] mb-1">Activities Validated</p>
                <p className="text-4xl font-syncopate font-black text-white italic tracking-tighter">
                  {subMetrics.activityCount}<span className="text-sm opacity-20 ml-2">/ {sport.tasks.length}</span>
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-separate border-spacing-y-4">
                <thead>
                  <tr className="text-[10px] font-syncopate font-black text-white/30 uppercase tracking-[0.4em]">
                    <th className="px-8 py-2">Node Sector</th>
                    <th className="px-8 py-2">Metric Identity</th>
                    <th className="px-8 py-2 text-center">Data State</th>
                    <th className="px-8 py-2 text-right">Weighted Result</th>
                  </tr>
                </thead>
                <tbody className="font-orbitron">
                  <MatrixRow sector="PHYSICAL" label="STRENGTH_MATRIX" val={subMetrics.strength} state={subMetrics.strength > 0 ? 'SYNCED' : 'AWAITING'} color="blue" />
                  <MatrixRow sector="PHYSICAL" label="SPEED_INDEX" val={subMetrics.speed} state={subMetrics.speed > 0 ? 'SYNCED' : 'AWAITING'} color="blue" />
                  <MatrixRow sector="PHYSICAL" label="STAMINA_LOAD" val={subMetrics.stamina} state={subMetrics.stamina > 0 ? 'SYNCED' : 'AWAITING'} color="blue" />
                  <MatrixRow sector="MENTAL" label="REFLEX_LATENCY" val={analysis.mental.reactionTimeScore} state={analysis.mental.reactionTimeScore > 0 ? "OPTIMAL" : "AWAITING"} color="pink" />
                  <MatrixRow sector="MENTAL" label="DOMAIN_LOGIC" val={analysis.mental.quizScore} state={analysis.mental.quizScore > 0 ? "VERIFIED" : "AWAITING"} color="pink" />
                  <MatrixRow sector="CREDENTIALS" label="CERT_POOL_AUTH" val={analysis.certificate.score} state={analysis.certificate.verified ? "AUTH_VALID" : "NO_SIG"} color="green" />
                </tbody>
              </table>
            </div>

            <div className="mt-16 pt-16 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="glass-bright p-10 rounded-[2.5rem] border-white/5 flex flex-col items-center justify-center group/score shadow-xl">
                <p className="text-[10px] font-syncopate font-black text-white/20 uppercase tracking-[0.6em] mb-6">OVERALL_AGGREGATE</p>
                <div className="text-8xl font-syncopate font-black text-white group-hover/score:neon-text-blue transition-all duration-700 italic tracking-tighter">
                  {finalResult.finalScore.toFixed(1)}
                  <span className="text-xl opacity-20 ml-2">%</span>
                </div>
                <div className="w-1/2 h-1 bg-white/5 mt-6 rounded-full overflow-hidden">
                   <div className="h-full bg-blue-500" style={{ width: `${finalResult.finalScore}%` }}></div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-blue-600/10 via-pink-600/10 to-transparent p-10 rounded-[2.5rem] border border-white/10 flex flex-col items-center justify-center shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                  <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
                </div>
                <p className="text-[10px] font-syncopate font-black text-pink-500 uppercase tracking-[0.6em] mb-6 relative">PERFORMANCE_TIER</p>
                <div className="text-6xl font-syncopate font-black text-white neon-text-pink italic tracking-tighter relative">
                  {finalResult.category.toUpperCase()}
                </div>
                <p className="text-[9px] font-orbitron font-black text-white/30 uppercase mt-4 tracking-widest">Neural Validation: 100% Deterministic</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="glass-bright p-8 rounded-[2.5rem] border-white/10 text-center relative overflow-hidden group shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-pink-500 to-green-500"></div>
            <h4 className="font-syncopate text-[10px] font-black uppercase tracking-[0.5em] text-white/30 mb-3">DISCIPLINE_RANK</h4>
            <div className="text-6xl font-syncopate font-black italic neon-text-blue group-hover:scale-110 transition-all duration-500">
              {disciplineRank ? `#${String(disciplineRank).padStart(2, '0')}` : '--'}
            </div>
            <p className="text-[10px] font-orbitron font-black text-blue-600 mt-3 uppercase tracking-[0.2em]">
              {profile.name} • {authUser?.email || 'athlete'}
            </p>
          </div>
          <Leaderboard
            sportId={sport.id}
            sportName={sport.name}
            profile={profile}
            authUser={authUser}
            finalScore={finalResult.finalScore}
            refreshTrigger={leaderboardVersion}
            onRankChange={setDisciplineRank}
          />
        </div>
      </div>
    </div>
  );
};

const MatrixRow = ({ sector, label, val, state, color }: { sector: string, label: string, val: number, state: string, color: string }) => {
  const colorMap: any = {
    blue: 'text-blue-400 bg-blue-400/10',
    pink: 'text-pink-400 bg-pink-400/10',
    green: 'text-green-400 bg-green-400/10'
  };
  
  return (
    <tr className="bg-white/[0.02] hover:bg-white/[0.06] transition-all group">
      <td className="px-8 py-6 first:rounded-l-[2rem]">
        <span className={`text-[8px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-lg ${colorMap[color]}`}>{sector}</span>
      </td>
      <td className="px-8 py-6 font-syncopate font-black text-sm text-white/80 group-hover:text-white uppercase tracking-tighter italic transition-colors">{label}</td>
      <td className="px-8 py-6 text-center">
        <span className="text-[9px] font-black font-orbitron text-white/20 group-hover:text-white/60 transition-colors uppercase tracking-[0.3em]">{state}</span>
      </td>
      <td className="px-8 py-6 text-right last:rounded-r-[2rem]">
        <span className="font-syncopate font-black text-2xl text-blue-400 italic">
          {val.toFixed(1)}<span className="text-[10px] opacity-20 ml-1.5">%</span>
        </span>
      </td>
    </tr>
  );
};

const ModuleLink = ({ title, label, icon, status, onClick, color }: { title: string, label: string, icon: string, status: string, onClick: () => void, color: string }) => {
  const styles: any = {
    blue: 'border-blue-500/20 hover:border-blue-400 hover:shadow-blue-500/20 text-blue-400',
    pink: 'border-pink-500/20 hover:border-pink-400 hover:shadow-pink-500/20 text-pink-400',
    green: 'border-green-500/20 hover:border-green-400 hover:shadow-green-500/20 text-green-400'
  };

  return (
    <button 
      onClick={onClick}
      className={`glass p-10 rounded-[3rem] text-left transition-all hover:-translate-y-3 active:scale-95 group relative overflow-hidden border-2 ${styles[color]}`}
    >
      <div className="absolute top-6 right-8 flex items-center gap-3">
        <span className="text-[8px] font-black uppercase tracking-widest opacity-30 group-hover:opacity-100 transition-opacity">{status}</span>
        <div className={`w-2.5 h-2.5 rounded-full ${status === 'COMPLETE' ? 'bg-green-500 shadow-[0_0_15px_#10b981]' : 'bg-white/10 animate-pulse'}`}></div>
      </div>
      <div className="text-6xl mb-8 transform group-hover:scale-125 transition-transform duration-700 filter grayscale group-hover:grayscale-0">{icon}</div>
      <h4 className="font-syncopate font-black text-white group-hover:neon-text transition-all mb-2 tracking-widest text-xl">{title}</h4>
      <p className="text-[10px] text-white/30 uppercase font-black tracking-[0.4em] leading-relaxed group-hover:text-white/60 transition-colors">{label}</p>
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-white/10 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-700"></div>
    </button>
  );
};

export default Dashboard;
