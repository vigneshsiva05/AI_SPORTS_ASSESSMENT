
import React, { useState, useRef, useCallback } from 'react';
import { SportConfig, PhysicalTask, AnalysisState } from '../types';
import { analyzeVideoWithMediaPipe } from '../services/mediaPipeService';
import { db } from '../services/databaseService';

interface Props {
  sport: SportConfig;
  analysis: AnalysisState;
  onTaskComplete: (taskId: string, result: number, score: number, logic: string, subMetrics?: any) => void;
  onBack: () => void;
}

const PhysicalAnalysis: React.FC<Props> = ({ sport, analysis, onTaskComplete, onBack }) => {
  const [analyzingTask, setAnalyzingTask] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const processFile = useCallback(async (taskId: string, file: File) => {
    if (!file.type.startsWith('video/')) {
      setError("INVALID FORMAT: PLEASE UPLOAD A VIDEO FILE (MP4, MOV, etc.)");
      return;
    }

    setAnalyzingTask(taskId);
    setError(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const task = sport.tasks.find(t => t.id === taskId)!;
      
      // Use MediaPipe Service (Client-side CV)
      const result = await analyzeVideoWithMediaPipe(file, task.name);
      
      if (result) {
        let score = 0;
        if (result.valid && result.count > 0) {
          score = Math.min(100, (result.count / task.benchmark) * 100);
        }
        
        const subMetrics = {
          ...result.subMetrics,
          rpm: result.rpm,
          speedCategory: result.speedCategory,
          staminaLevel: result.staminaLevel,
          strengthLevel: result.strengthLevel
        };

        const uploadRes = await db.uploadVideoSubmission(file, {
          sportId: sport.id,
          sportName: sport.name,
          taskId,
          taskName: task.name,
          result: result.count,
          score,
          logic: result.logic,
          subMetrics
        });

        onTaskComplete(
          taskId, 
          result.count, 
          score, 
          result.logic,
          {
            ...subMetrics,
            videoUrl: uploadRes.videoUrl || '',
            storageProvider: uploadRes.storageProvider || '',
            uploadDate: uploadRes.uploadDate || new Date().toISOString(),
          }
        );
        setAnalyzingTask(null);
      } else {
        setError("TELEMETRY ERROR – UNABLE TO TRACK POSE KEYPOINTS");
        setAnalyzingTask(null);
      }
    };
    reader.readAsDataURL(file);
  }, [sport.id, sport.name, sport.tasks, onTaskComplete]);

  return (
    <div className="relative min-h-[85vh] w-full max-w-7xl mx-auto rounded-[4rem] overflow-hidden glass p-8 md:p-16 animate-in fade-in zoom-in-95 duration-1000">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <img src={sport.imageUrl} alt="" className="w-full h-full object-cover opacity-30 blur-[100px] scale-125" />
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/40 to-blue-900/10"></div>
        <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>
      </div>

      <div className="relative z-10 space-y-12">
        <div className="flex flex-col md:flex-row items-center justify-between border-b border-white/5 pb-10 gap-6">
          <button onClick={onBack} className="text-white/40 hover:text-white flex items-center gap-3 transition-all font-syncopate font-black uppercase text-[10px] tracking-[0.4em] group self-start">
            <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:border-blue-500/50 transition-all shadow-xl">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
              </svg>
            </div>
            DASHBOARD_EXIT
          </button>
          <div className="text-center md:text-right">
             <h2 className="text-4xl md:text-6xl font-syncopate font-black uppercase tracking-tighter italic neon-text-blue">MOTION_AUDIT</h2>
             <div className="flex flex-col md:flex-row md:items-center justify-end gap-3 mt-3">
                <p className="text-[10px] font-orbitron font-black uppercase tracking-[0.4em] text-white/20">Protocol: Deterministic Keypoint Tracking</p>
                <div className="hidden md:block w-1.5 h-1.5 bg-blue-500/50 rounded-full"></div>
                <p className="text-[9px] font-syncopate font-bold text-blue-400/60 uppercase tracking-widest italic">V5.2 RPM-Sync</p>
             </div>
          </div>
        </div>

        <div className="bg-blue-500/5 border border-blue-500/20 rounded-3xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-xl">!</div>
          <div>
            <p className="text-[10px] font-syncopate font-black text-blue-400 uppercase tracking-widest mb-1">Strict Deterministic Metrics</p>
            <p className="text-[11px] font-orbitron text-white/40 leading-relaxed uppercase tracking-wider">
              1 Count = 160° Start → 90° Depth → 160° Lockout. <br/>
              Speed Classification: SLOW (&lt;10 RPM), MODERATE (10-20), FAST (&gt;20).
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 text-red-400 p-8 rounded-[2.5rem] text-[11px] font-orbitron uppercase tracking-widest flex items-center gap-8 animate-in slide-in-from-top-4 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center text-red-400 font-black text-3xl shadow-[0_0_30px_rgba(239,68,68,0.2)]">!</div>
            <div className="flex-1">
              <p className="font-syncopate font-black text-xl mb-1 italic tracking-tighter">TELEMETRY_ABORTED</p>
              <p className="opacity-70">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-white/20 hover:text-white uppercase font-black tracking-widest">dismiss</button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {sport.tasks.map(task => (
            <PhysicalTaskCard 
              key={task.id}
              task={task}
              isDone={!!analysis.physical.tasks[task.id]}
              completedData={analysis.physical.tasks[task.id]}
              isAnalyzing={analyzingTask === task.id}
              onFileSelect={(file) => processFile(task.id, file)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

interface TaskCardProps {
  task: PhysicalTask;
  isDone: boolean;
  completedData: any;
  isAnalyzing: boolean;
  onFileSelect: (file: File) => void;
}

const PhysicalTaskCard: React.FC<TaskCardProps> = ({ task, isDone, completedData, isAnalyzing, onFileSelect }) => {
  const [isDraggedOver, setIsDraggedOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isAnalyzing) setIsDraggedOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggedOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggedOver(false);
    if (isAnalyzing) return;
    
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleClick = () => {
    if (!isAnalyzing) fileInputRef.current?.click();
  };

  const isFailedAttempt = isDone && (completedData.result === 0);

  return (
    <div 
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`glass rounded-[3rem] relative p-10 border transition-all duration-500 flex flex-col justify-between h-[640px] shadow-2xl overflow-hidden group ${
        isFailedAttempt ? 'border-red-500/40 bg-red-500/5' :
        isDone ? 'border-green-500/40 bg-green-500/5' : 
        isDraggedOver ? 'border-blue-400 bg-blue-500/10 scale-[1.02] shadow-blue-500/20' : 
        'border-white/10 hover:border-blue-500/50'
      } ${isAnalyzing ? 'cursor-wait' : 'cursor-pointer hover:shadow-2xl hover:-translate-y-1'}`}
      onClick={handleClick}
    >
      {isAnalyzing && <div className="scan-laser"></div>}
      
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className={`text-[8px] font-black uppercase tracking-[0.3em] mb-2 block ${
              isFailedAttempt ? 'text-red-400' : 
              isDone ? 'text-green-400' : 
              isAnalyzing ? 'text-blue-400/40' : 'text-blue-400/40'
            }`}>
              {isFailedAttempt ? 'PROTOCOL_BREACH' : isDone ? 'BIOMETRIC_VERIFIED' : isAnalyzing ? 'ANALYSIS_IN_PROGRESS' : 'AWAITING_SIGNAL'}
            </span>
            <h3 className="text-2xl font-syncopate font-black text-white italic group-hover:neon-text-blue transition-all uppercase tracking-tighter leading-tight">{task.name}</h3>
          </div>
          {isDone ? (
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-lg shadow-2xl animate-in zoom-in duration-500 ${isFailedAttempt ? 'bg-red-500 shadow-red-500/40' : 'bg-green-500 shadow-green-500/40'}`}>
              {isFailedAttempt ? '!' : '✓'}
            </div>
          ) : (
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-2xl transition-all duration-700 ${isDraggedOver ? 'scale-125 rotate-12' : 'opacity-10 group-hover:opacity-100 group-hover:scale-110'}`}>
              {isAnalyzing ? '🧬' : '📹'}
            </div>
          )}
        </div>

        <div className={`space-y-4 p-5 rounded-2xl border transition-all ${isFailedAttempt ? 'bg-red-500/10 border-red-500/20' : 'bg-white/5 border-white/5 group-hover:border-blue-500/20'}`}>
          <div className="flex justify-between items-center mb-2">
             <p className="text-[9px] text-white/30 font-black uppercase tracking-widest">Benchmark</p>
             <p className="text-xs font-orbitron font-black text-white">{task.benchmark} {task.type === 'count' ? 'REPS' : 'UNIT'}</p>
          </div>

          {isDone && !isFailedAttempt ? (
            <div className="pt-4 border-t border-white/10 space-y-5">
               <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-green-400/40 mb-1">AUDITED_COUNT</p>
                    <p className="text-5xl font-syncopate font-black text-white italic tracking-tighter leading-none">
                      {completedData.result}
                      <span className="text-sm text-green-400 opacity-60 ml-2 uppercase">
                        {task.type === 'time' ? 'SEC' : task.type === 'distance' ? 'CM' : 'REPS'}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-black uppercase tracking-widest text-blue-400/40 mb-1">EFFICIENCY</p>
                    <p className="text-2xl font-syncopate font-black text-blue-400 italic tracking-tighter leading-none">
                      {completedData.score?.toFixed(1)}%
                    </p>
                  </div>
               </div>
               
               {/* Telemetry HUD */}
               <div className="space-y-3 mt-4 pt-4 border-t border-white/5">
                  <TelemetryHUD label="SPEED (RPM)" value={completedData.rpm || 0} category={completedData.speedCategory} />
                  <TelemetryHUD label="STAMINA" category={completedData.staminaLevel} />
                  <TelemetryHUD label="STRENGTH" category={completedData.strengthLevel} />
               </div>
            </div>
          ) : isDone && isFailedAttempt && (
            <div className="pt-4 border-t border-red-500/20 text-center">
              <p className="text-[10px] font-orbitron font-black text-red-400 uppercase tracking-widest leading-relaxed">
                ZERO_COUNT_RECORDED
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-6">
        {isAnalyzing ? (
          <div className="flex flex-col items-center gap-4 text-blue-400 font-syncopate font-black text-[9px] animate-pulse tracking-[0.4em] bg-blue-500/10 p-8 rounded-3xl border border-blue-500/30">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            TRACKING_POSE_KEYPOINTS
          </div>
        ) : (
          <div className="flex flex-col gap-4">
             {isDone && (
               <div className="space-y-2">
                  <p className={`text-[8px] font-orbitron text-center uppercase tracking-widest leading-relaxed px-4 ${isFailedAttempt ? 'text-red-400/60' : 'text-white/20'}`}>
                    {completedData.logic || "Neural analysis verified movement efficiency."}
                  </p>
                  {completedData.videoUrl && (
                    <div className="text-center">
                      <a
                        href={completedData.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-block text-[10px] font-bold text-blue-500 hover:underline"
                      >
                        Video Saved ({completedData.storageProvider || 'mongo'}) ↗
                      </a>
                    </div>
                  )}
               </div>
             )}
             
             <div className="relative group/btn">
                <div className={`border-2 border-dashed rounded-[2rem] p-6 flex flex-col items-center gap-3 transition-all duration-300 ${
                  isDraggedOver ? 'border-blue-400 bg-blue-400/10' : 
                  'border-white/10 bg-white/5 group-hover:border-blue-500/50 group-hover:bg-blue-500/5'
                }`}>
                   <svg className={`w-5 h-5 transition-transform duration-500 ${isDraggedOver ? '-translate-y-2' : 'group-hover/btn:-translate-y-1'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0l-4 4m4-4v12" />
                   </svg>
                   <div className="text-center">
                     <p className="font-syncopate font-black text-[8px] text-white uppercase tracking-[0.2em] italic mb-1">
                       {isDone ? 'RE-SCAN_NODE' : isDraggedOver ? 'DROP_VIDEO' : 'UPLOAD_FOOTAGE'}
                     </p>
                   </div>
                </div>
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="video/*" 
                  className="hidden" 
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) onFileSelect(file);
                  }}
                />
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

const TelemetryHUD = ({ label, value, category }: { label: string, value?: number, category?: string }) => (
  <div className="flex items-center justify-between">
    <p className="text-[7px] font-black text-white/40 uppercase tracking-widest">{label}</p>
    <div className="flex items-center gap-3">
      {value !== undefined && (
        <span className="text-[9px] font-orbitron font-black text-white/60">{value.toFixed(1)}</span>
      )}
      <span className={`text-[9px] font-syncopate font-black px-2 py-0.5 rounded border border-white/5 ${
        category === 'FAST' || category === 'HIGH' || category === 'ADVANCED' ? 'text-green-400 bg-green-500/10' :
        category === 'MODERATE' || category === 'MEDIUM' || category === 'INTERMEDIATE' ? 'text-blue-400 bg-blue-500/10' :
        'text-amber-400 bg-amber-500/10'
      }`}>
        {category || 'N/A'}
      </span>
    </div>
  </div>
);

export default PhysicalAnalysis;
