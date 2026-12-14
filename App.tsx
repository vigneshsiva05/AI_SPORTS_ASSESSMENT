
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { AthleteProfile, SportConfig, AnalysisState, TalentCategory, EvaluationResult, PhysicalTask, HistoryRecord, AuthUser } from './types';
import { SPORTS, STATES, DISTRICTS } from './constants';
import { db } from './services/databaseService';
import AuthScreen from './components/AuthScreen';
import SportSelection from './components/SportSelection';
import Dashboard from './components/Dashboard';
import PhysicalAnalysis from './components/PhysicalAnalysis';
import MentalAnalysis from './components/MentalAnalysis';
import CertificateAnalysis from './components/CertificateAnalysis';
import ProfileSidebar from './components/ProfileSidebar';

type View = 'auth' | 'sport-selection' | 'dashboard' | 'physical' | 'mental' | 'certificate';

const DEFAULT_ANALYSIS: AnalysisState = {
  physical: { tasks: {}, totalScore: 0 },
  mental: { reactionTimeScore: 0, quizScore: 0, totalScore: 0 },
  certificate: { score: 0, certificates: [], verified: false }
};

const buildFallbackProfile = (user: AuthUser): AthleteProfile => ({
  name: user.name || user.email.split('@')[0],
  age: 18,
  gender: 'Male',
  height: 175,
  weight: 70,
  state: STATES[0],
  district: DISTRICTS[STATES[0]] ? DISTRICTS[STATES[0]][0] : 'Sector_A',
});

const App: React.FC = () => {
  const [view, setView] = useState<View>('auth');
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<AthleteProfile | null>(null);
  const [selectedSport, setSelectedSport] = useState<SportConfig | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [dbError, setDbError] = useState('');
  const [leaderboardVersion, setLeaderboardVersion] = useState(0);
  
  const [analysis, setAnalysis] = useState<AnalysisState>(DEFAULT_ANALYSIS);

  const loadUserData = useCallback(async (user: AuthUser, initialProfile?: AthleteProfile | null) => {
    const [savedProfile, savedHistory, savedAnalysis] = await Promise.all([
      initialProfile ? Promise.resolve(initialProfile) : db.getProfile(),
      db.getHistory(),
      db.getAnalysis(),
    ]);

    const activeProfile = savedProfile || buildFallbackProfile(user);
    setProfile(activeProfile);
    setHistory(savedHistory);
    setAnalysis(savedAnalysis || DEFAULT_ANALYSIS);
    setView('sport-selection');
  }, []);

  useEffect(() => {
    const initDb = async () => {
      const health = await db.getHealth();
      setIsDbConnected(health.dbConnected);
      setDbError(health.dbError);

      const stored = db.getStoredAuth();
      if (stored.token) {
        const verifiedUser = await db.verifySession();
        if (verifiedUser) {
          setAuthUser(verifiedUser);
          await loadUserData(verifiedUser);
          return;
        }
      } else if (stored.user && !health.dbConnected) {
        setAuthUser(stored.user);
        await loadUserData(stored.user);
        return;
      }

      setView('auth');
    };
    initDb();
  }, [loadUserData]);

  useEffect(() => {
    if (isDbConnected) return;
    const timer = setInterval(async () => {
      const health = await db.getHealth();
      setIsDbConnected(health.dbConnected);
      setDbError(health.dbError);
    }, 5000);
    return () => clearInterval(timer);
  }, [isDbConnected]);

  const handleRetryConnection = async () => {
    const health = await db.reconnectDb();
    setIsDbConnected(health.dbConnected);
    setDbError(health.dbError);
    return health;
  };

  const handleAuthSuccess = async (user: AuthUser, profileFromAuth?: AthleteProfile | null) => {
    setAuthUser(user);
    const health = await db.getHealth();
    setIsDbConnected(health.dbConnected);
    setDbError(health.dbError);
    await loadUserData(user, profileFromAuth);
  };

  const handleLogout = () => {
    db.logout();
    setAuthUser(null);
    setProfile(null);
    setSelectedSport(null);
    setHistory([]);
    setAnalysis(DEFAULT_ANALYSIS);
    setView('auth');
  };

  useEffect(() => {
    if (authUser && profile) db.saveProfile(profile);
  }, [authUser, profile]);

  useEffect(() => {
    if (authUser && history.length > 0) db.saveHistory(history);
  }, [authUser, history]);

  useEffect(() => {
    if (authUser) db.saveAnalysis(analysis);
  }, [authUser, analysis]);

  const handleSportSelect = (sport: SportConfig) => {
    setSelectedSport(sport);
    setView('dashboard');
  };

  const updatePhysicalTask = (taskId: string, result: number, score: number, logic: string, subMetrics?: any) => {
    setAnalysis(prev => {
      const newTasks = { ...prev.physical.tasks, [taskId]: { 
        ...selectedSport!.tasks.find(t => t.id === taskId)!, 
        result, 
        score,
        logic,
        speedScore: subMetrics?.speed,
        staminaScore: subMetrics?.stamina,
        strengthScore: subMetrics?.strength,
        rpm: subMetrics?.rpm,
        speedCategory: subMetrics?.speedCategory,
        staminaLevel: subMetrics?.staminaLevel,
        strengthLevel: subMetrics?.strengthLevel,
        videoUrl: subMetrics?.videoUrl,
        storageProvider: subMetrics?.storageProvider,
        uploadDate: subMetrics?.uploadDate,
      }};
      const sportTaskIds = new Set(selectedSport!.tasks.map(t => t.id));
      const tasksArray = Object.values(newTasks).filter((t: PhysicalTask) => sportTaskIds.has(t.id)) as PhysicalTask[];
      const avgScore = tasksArray.reduce((acc: number, t: PhysicalTask) => acc + (t.score || 0), 0) / selectedSport!.tasks.length;
      return { ...prev, physical: { tasks: newTasks, totalScore: avgScore } };
    });
  };

  const updateMentalScore = (reactionScore: number, quizScore: number) => {
    const total = (reactionScore * 0.40) + (quizScore * 0.60);
    setAnalysis(prev => ({
      ...prev,
      mental: { reactionTimeScore: reactionScore, quizScore, totalScore: total }
    }));
  };

  const addCertificate = (cert: any, scoreBoost: number) => {
    setAnalysis(prev => {
      const newScore = Math.min(100, prev.certificate.score + scoreBoost);
      return {
        ...prev,
        certificate: {
          ...prev.certificate,
          score: newScore,
          certificates: [...prev.certificate.certificates, cert],
          verified: true
        }
      };
    });
  };

  const evaluation = useMemo((): EvaluationResult => {
    let p = analysis.physical.totalScore;
    if (selectedSport) {
      const sportTasks = selectedSport.tasks
        .map(t => analysis.physical.tasks[t.id])
        .filter(Boolean) as PhysicalTask[];
      p = sportTasks.reduce((acc, t) => acc + (t.score || 0), 0) / selectedSport.tasks.length;
    }
    const m = analysis.mental.totalScore;
    const c = analysis.certificate.score;
    const final = (p * 0.45) + (m * 0.35) + (c * 0.20);
    
    let cat = TalentCategory.DEVELOPMENT;
    if (final >= 85) cat = TalentCategory.ELITE;
    else if (final >= 70) cat = TalentCategory.ADVANCED;
    else if (final >= 50) cat = TalentCategory.EMERGING;

    return {
      physicalScore: p,
      mentalScore: m,
      certificateScore: c,
      finalScore: final,
      category: cat
    };
  }, [analysis, selectedSport]);

  useEffect(() => {
    if (view === 'dashboard' && evaluation.finalScore > 10 && selectedSport) {
      const record: HistoryRecord = {
        sportName: selectedSport.name,
        date: new Date().toLocaleDateString(),
        score: evaluation.finalScore,
        category: evaluation.category
      };
      setHistory(prev => {
        if (prev.length > 0 && prev[0].sportName === record.sportName && Math.abs(prev[0].score - record.score) < 0.1) {
          return prev;
        }
        return [record, ...prev].slice(0, 5);
      });
    }
  }, [view, evaluation.finalScore, selectedSport]);

  useEffect(() => {
    if (!authUser || !profile || !selectedSport || evaluation.finalScore <= 0) return;

    const sportTaskList = selectedSport.tasks
      .map(t => analysis.physical.tasks[t.id])
      .filter(Boolean);
    const latestVideoTask = [...sportTaskList].reverse().find(t => !!t.videoUrl);

    const syncAssessment = async () => {
      const saved = await db.saveAssessment({
        sportId: selectedSport.id,
        sport: selectedSport.name,
        assessmentType: 'Physical + Mental Assessment',
        videoUrl: latestVideoTask?.videoUrl || '',
        storageProvider: latestVideoTask?.storageProvider || '',
        uploadDate: latestVideoTask?.uploadDate,
        physicalScore: evaluation.physicalScore,
        mentalScore: evaluation.mentalScore,
        certificateScore: evaluation.certificateScore,
        finalScore: evaluation.finalScore,
        category: evaluation.category,
        hasNationalCert: analysis.certificate.certificates.some(c => c.level === 'National'),
        tasks: analysis.physical.tasks,
      });
      if (saved) {
        setLeaderboardVersion(v => v + 1);
      }
    };

    syncAssessment();
  }, [authUser, profile, selectedSport, evaluation, analysis]);

  const handleSystemReset = async () => {
    if (confirm("ARCHIVE PURGE: ARE YOU SURE YOU WANT TO DELETE ALL BIOMETRIC DATA?")) {
      await db.purge();
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen text-slate-900 flex flex-col relative overflow-x-hidden">
      <header className="glass border-b border-black/5 p-5 sticky top-0 z-50 flex justify-between items-center bg-white/80 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center font-syncopate font-black text-2xl text-white-force shadow-xl">S</div>
          <div>
            <h1 className="text-2xl font-syncopate font-black tracking-tighter leading-none italic text-slate-900">SPORTS <span className="neon-text-blue">AI</span></h1>
            <div className="flex items-center gap-2 mt-1">
               <div className={`w-1.5 h-1.5 rounded-full ${isDbConnected ? 'bg-green-600 shadow-[0_0_5px_#16a34a]' : 'bg-red-500 animate-pulse'}`}></div>
               <p className="text-[10px] uppercase tracking-[0.4em] text-slate-400 font-black">
                 {isDbConnected ? 'DB_LINK_ACTIVE' : 'DB_OFFLINE'}
               </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {profile && (
            <button 
              onClick={() => setIsProfileOpen(true)}
              className="glass-bright px-4 py-2 rounded-xl flex items-center gap-3 hover:border-blue-500 transition-all group"
              title="View Biometric Profile"
            >
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white-force flex items-center justify-center font-black text-sm">
                {profile.name[0]}
              </div>
              <div className="text-left hidden sm:block">
                <p className="text-xs font-syncopate font-black tracking-tight text-slate-800 uppercase leading-none">{profile.name}</p>
                <p className="text-[9px] font-orbitron font-bold text-blue-600 tracking-widest">
                  {authUser?.email || profile.district}
                </p>
              </div>
            </button>
          )}
          {profile && (
            <button 
              onClick={handleSystemReset}
              className="w-10 h-10 rounded-xl glass border-red-500/20 text-red-600/40 hover:text-red-600 hover:bg-red-500/5 transition-all flex items-center justify-center"
              title="Factory Reset Database"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
          {authUser && (
            <button
              onClick={handleLogout}
              className="glass px-3 py-2 rounded-xl hover:border-blue-500 text-slate-600 hover:text-slate-900 transition-all text-xs font-bold"
              title={`Signed in as ${authUser.email}`}
            >
              Logout
            </button>
          )}
        </div>
      </header>

      {profile && (
        <ProfileSidebar 
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          profile={profile} 
          analysis={analysis} 
          evaluation={evaluation} 
          selectedSport={selectedSport}
          history={history}
        />
      )}

      <main className="flex-1 p-6 md:p-12 max-w-screen-2xl mx-auto w-full transition-all duration-500">
        {view === 'auth' && (
          <AuthScreen
            isDbConnected={isDbConnected}
            dbError={dbError}
            onRetryConnection={handleRetryConnection}
            onAuthSuccess={handleAuthSuccess}
          />
        )}

        {view === 'sport-selection' && (
          <SportSelection 
            sports={SPORTS} 
            onSelect={handleSportSelect} 
            onBack={() => {
              if (confirm("SIGN OUT AND RETURN TO LOGIN?")) {
                 handleLogout();
              }
            }} 
          />
        )}
        
        {view === 'dashboard' && selectedSport && profile && (
          <Dashboard 
            sport={selectedSport} 
            profile={profile} 
            authUser={authUser}
            analysis={analysis} 
            finalResult={evaluation}
            leaderboardVersion={leaderboardVersion}
            onNavigate={setView}
            onBack={() => setView('sport-selection')}
          />
        )}
        
        {view === 'physical' && selectedSport && (
          <PhysicalAnalysis 
            sport={selectedSport} 
            analysis={analysis}
            onTaskComplete={updatePhysicalTask} 
            onBack={() => setView('dashboard')} 
          />
        )}
        
        {view === 'mental' && selectedSport && (
          <MentalAnalysis 
            sport={selectedSport} 
            onComplete={updateMentalScore} 
            onBack={() => setView('dashboard')} 
          />
        )}
        
        {view === 'certificate' && selectedSport && (
          <CertificateAnalysis 
            sport={selectedSport} 
            onComplete={addCertificate} 
            onBack={() => setView('dashboard')} 
          />
        )}
      </main>

      <footer className="p-6 text-center text-[10px] text-slate-300 uppercase tracking-[0.5em] font-black glass border-t border-black/5">
        Neural Engine Active // Protocol 0xF8-X99 // Database Synced // 2024 V6.0 Deterministic
      </footer>
    </div>
  );
};
export default App;
