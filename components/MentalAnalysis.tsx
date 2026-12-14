
import React, { useState, useRef } from 'react';
import { SportConfig } from '../types';

interface Props {
  sport: SportConfig;
  onComplete: (reactionScore: number, quizScore: number) => void;
  onBack: () => void;
}

const MentalAnalysis: React.FC<Props> = ({ sport, onComplete, onBack }) => {
  const [step, setStep] = useState<'reaction' | 'quiz'>('reaction');
  
  // Reaction Test State
  const [reactionStage, setReactionStage] = useState<'idle' | 'waiting' | 'ready' | 'result'>('idle');
  const [reactionTimes, setReactionTimes] = useState<number[]>([]);
  const [currentStartTime, setCurrentStartTime] = useState<number>(0);
  const timeoutRef = useRef<any>(null);

  // Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const startReactionRound = () => {
    setReactionStage('waiting');
    const delay = 1200 + Math.random() * 3500;
    timeoutRef.current = setTimeout(() => {
      setReactionStage('ready');
      setCurrentStartTime(Date.now());
    }, delay);
  };

  const handleReactionClick = () => {
    if (reactionStage === 'waiting') {
      clearTimeout(timeoutRef.current);
      setReactionStage('idle');
      alert("⚠️ FALSE START! NEURAL DESYNC DETECTED.");
    } else if (reactionStage === 'ready') {
      const time = Date.now() - currentStartTime;
      const newTimes = [...reactionTimes, time];
      setReactionTimes(newTimes);
      
      if (newTimes.length >= 5) {
        setReactionStage('result');
      } else {
        setReactionStage('idle');
      }
    }
  };

  const calculateReactionScore = () => {
    const sorted = [...reactionTimes].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    return Math.max(0, Math.min(100, (500 - median) / 3.5 + 50));
  };

  const handleQuizAnswer = (index: number) => {
    const isCorrect = index === sport.quiz[quizIndex].correctIndex;
    if (isCorrect) setCorrectCount(c => c + 1);

    if (quizIndex < sport.quiz.length - 1) {
      setQuizIndex(quizIndex + 1);
    } else {
      const reactionScore = calculateReactionScore();
      const quizScore = ((correctCount + (isCorrect ? 1 : 0)) / sport.quiz.length) * 100;
      onComplete(reactionScore, quizScore);
      onBack();
    }
  };

  return (
    <div className="max-w-5xl mx-auto glass rounded-[4rem] p-16 border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in-95 duration-700 relative overflow-hidden min-h-[70vh]">
      {/* Background Layer to prevent black screen */}
      <div className="absolute inset-0 z-0">
        <img src={sport.imageUrl} alt="" className="w-full h-full object-cover opacity-20 blur-3xl scale-110" />
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-pink-500 to-blue-500 animate-pulse z-10"></div>
      
      <div className="mb-12 flex justify-between items-center relative z-10">
        <button onClick={onBack} className="text-white/30 hover:text-white flex items-center gap-3 transition-all font-syncopate font-black text-[10px] uppercase tracking-[0.4em] group">
          <div className="w-10 h-10 rounded-full glass flex items-center justify-center group-hover:bg-pink-500/20 transition-all">✕</div>
          ABORT_EXTRACT
        </button>
        <span className="text-[10px] font-syncopate font-black text-pink-400 bg-pink-400/5 px-6 py-3 rounded-full uppercase tracking-[0.4em] border border-pink-400/20">MODULE: NEURAL_LATENCY</span>
      </div>

      {step === 'reaction' ? (
        <div className="text-center relative z-10">
          <h2 className="text-7xl font-syncopate font-black uppercase tracking-tighter mb-4 italic neon-text-pink">SYNAPTIC_REFLEX</h2>
          <p className="text-white/20 font-orbitron text-[10px] uppercase tracking-[0.6em] mb-16">Cognitive Response Threshold Calibration</p>
          
          <div 
            onClick={handleReactionClick}
            className={`w-full h-96 rounded-[3.5rem] flex flex-col items-center justify-center cursor-pointer transition-all duration-75 select-none border-4 ${
              reactionStage === 'ready' ? 'bg-blue-500/30 border-blue-400 shadow-[0_0_80px_rgba(59,130,246,0.6)] scale-105' : 
              reactionStage === 'waiting' ? 'bg-amber-500/5 border-amber-500 animate-pulse' : 'bg-black/60 border-white/10 hover:border-pink-500/40'
            }`}
          >
            <div className={`text-8xl mb-8 transition-all ${reactionStage === 'ready' ? 'scale-150' : 'scale-100 opacity-20'}`}>⚡</div>
            <span className="text-3xl font-syncopate font-black uppercase italic tracking-[0.3em] text-white text-center px-12">
              {reactionStage === 'idle' ? 'INIT_SEQUENCE' : 
               reactionStage === 'waiting' ? 'AWAITING_SIGNAL...' : 
               reactionStage === 'ready' ? 'STRIKE_NOW!' : 'DATA_EXTRACTED'}
            </span>
            {reactionStage === 'waiting' && <div className="mt-6 text-[11px] font-orbitron text-amber-500 uppercase tracking-[0.8em] animate-bounce">SYNCING_VECTORS...</div>}
          </div>

          <div className="mt-16 flex flex-col items-center gap-8">
            {reactionStage === 'idle' && (
               <button 
                onClick={startReactionRound}
                className="btn-neon px-20 py-6 rounded-3xl font-syncopate font-black text-white italic transition-all shadow-2xl text-xl uppercase tracking-tighter"
              >
                ENGAGE_ROUND ({reactionTimes.length}/5) &raquo;
              </button>
            )}

            {reactionStage === 'result' && (
              <button 
                onClick={() => setStep('quiz')}
                className="bg-blue-500 hover:bg-blue-400 px-20 py-8 rounded-[2.5rem] font-syncopate font-black text-white italic transition-all shadow-2xl animate-bounce text-2xl uppercase tracking-tighter border-2 border-blue-300 shadow-blue-500/50"
              >
                PROCEED_TO_LOGIC_GATE &raquo;
              </button>
            )}

            <div className="flex justify-center gap-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`w-20 h-14 rounded-2xl flex items-center justify-center border transition-all ${reactionTimes[i] ? 'bg-pink-500/10 border-pink-400 text-pink-400' : 'bg-white/5 border-white/10 text-white/5'}`}>
                  <span className="font-orbitron font-black text-xs">{reactionTimes[i] ? `${reactionTimes[i]}MS` : '--'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="animate-in slide-in-from-right-10 duration-700 relative z-10">
          <div className="flex justify-between items-end mb-16 pb-10 border-b border-white/10">
            <div>
              <h2 className="text-5xl font-syncopate font-black uppercase tracking-tighter italic neon-text-blue">LOGIC_EXTRACTION</h2>
              <p className="text-[10px] font-orbitron font-black text-white/20 uppercase tracking-[0.5em] mt-2">Domain Knowledge Verification</p>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-[11px] font-orbitron font-black text-white/40 uppercase tracking-[0.5em]">BIT_{quizIndex + 1}_OF_{sport.quiz.length}</span>
              <div className="w-40 h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                <div className="h-full bg-blue-500 shadow-[0_0_10px_#3b82f6]" style={{width: `${((quizIndex + 1) / sport.quiz.length) * 100}%`}}></div>
              </div>
            </div>
          </div>
          
          <p className="text-4xl font-syncopate font-black mb-16 leading-[1.1] tracking-tighter text-white uppercase italic">{sport.quiz[quizIndex].question}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sport.quiz[quizIndex].options.map((opt, i) => (
              <button
                key={i}
                onClick={() => handleQuizAnswer(i)}
                className="w-full text-left p-10 rounded-[2.5rem] glass border-white/10 hover:border-blue-500/50 hover:bg-blue-500/10 transition-all group flex items-center gap-8 shadow-xl"
              >
                <span className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center font-syncopate font-black text-xl text-white/30 group-hover:bg-blue-500 group-hover:text-white transition-all transform group-hover:scale-110 shadow-lg">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="text-2xl font-orbitron font-black text-white/80 group-hover:text-white tracking-tighter">{opt}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MentalAnalysis;
