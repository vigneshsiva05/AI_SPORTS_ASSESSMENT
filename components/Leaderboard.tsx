import React, { useCallback, useEffect, useState } from 'react';
import { AuthUser, AthleteProfile, LeaderboardEntry } from '../types';
import { db } from '../services/databaseService';

interface Props {
  sportId: string;
  sportName: string;
  profile: AthleteProfile;
  authUser: AuthUser | null;
  finalScore: number;
  refreshTrigger?: number;
  onRankChange?: (rank: number | null) => void;
}

const Leaderboard: React.FC<Props> = ({
  sportId,
  sportName,
  profile,
  authUser,
  finalScore,
  refreshTrigger = 0,
  onRankChange,
}) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [scope, setScope] = useState<'sport' | 'all'>('sport');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBoard = useCallback(async () => {
    const querySport = scope === 'sport' ? sportId : 'all';
    const data = await db.getLeaderboard(querySport);
    if (data === null) {
      setError('Unable to load live MongoDB leaderboard.');
      setLoading(false);
      return;
    }
    setError(null);
    setEntries(data);
    setLoading(false);

    if (onRankChange) {
      const sportOnlyMatch = data.find(
        (e) =>
          (scope === 'sport' || e.sportId === sportId) &&
          ((authUser?.id && e.userId === authUser.id) ||
            (authUser?.email && e.username?.toLowerCase() === authUser.email.toLowerCase()))
      );
      onRankChange(sportOnlyMatch ? sportOnlyMatch.rank : null);
    }
  }, [scope, sportId, authUser, onRankChange]);

  useEffect(() => {
    setLoading(true);
    fetchBoard();
  }, [fetchBoard, finalScore, refreshTrigger]);

  // Live poll every 10s so new athletes completing assessments appear automatically
  useEffect(() => {
    const interval = setInterval(fetchBoard, 10000);
    return () => clearInterval(interval);
  }, [fetchBoard]);

  const currentUsername = authUser?.email?.toLowerCase() || '';

  return (
    <div className="glass rounded-[2.5rem] overflow-hidden animate-in slide-in-from-right-4 duration-700 border border-slate-200 shadow-2xl relative bg-white/95">
      <div className="bg-slate-50/90 p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xs font-syncopate font-black uppercase tracking-[0.25em] text-slate-800 italic">
            LIVE LEADERBOARD
          </h3>
          <p className="text-[10px] font-orbitron font-bold text-blue-600 mt-1 uppercase">
            {scope === 'sport' ? `${sportName} Rankings` : 'All Sports Rankings'} • MongoDB Live
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScope('sport')}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all ${
              scope === 'sport'
                ? 'bg-blue-600 text-white-force shadow'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-400'
            }`}
          >
            {sportName}
          </button>
          <button
            type="button"
            onClick={() => setScope('all')}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all ${
              scope === 'all'
                ? 'bg-blue-600 text-white-force shadow'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-400'
            }`}
          >
            All Sports
          </button>
          <button
            type="button"
            onClick={fetchBoard}
            title="Refresh leaderboard"
            className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:border-blue-400 text-xs font-bold"
          >
            ↻
          </button>
        </div>
      </div>

      <div className="p-5">
        {loading ? (
          <div className="py-10 text-center text-xs font-orbitron font-bold text-slate-400 uppercase tracking-widest">
            Loading MongoDB rankings...
          </div>
        ) : error ? (
          <div className="py-8 text-center text-xs font-semibold text-red-600 bg-red-50 rounded-2xl border border-red-200 px-4">
            {error}
          </div>
        ) : entries.length === 0 ? (
          <div className="py-10 text-center space-y-2 bg-slate-50 rounded-2xl border border-dashed border-slate-200 px-4">
            <p className="text-xs font-syncopate font-black text-slate-700 uppercase">
              No Assessments Saved Yet
            </p>
            <p className="text-[11px] text-slate-500">
              Complete physical & mental assessments as <strong>{profile.name}</strong> ({currentUsername || 'athlete'}) to post the first real ranking in MongoDB.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-separate border-spacing-y-2">
              <thead>
                <tr className="text-[10px] font-syncopate font-black uppercase tracking-wider text-slate-400">
                  <th className="px-3 py-2">Rank</th>
                  <th className="px-3 py-2">Login Username</th>
                  <th className="px-3 py-2">Athlete Name</th>
                  <th className="px-3 py-2">Sport</th>
                  <th className="px-3 py-2 text-right">Final Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const isCurrentUser =
                    (authUser?.id && entry.userId === authUser.id) ||
                    (currentUsername && entry.username?.toLowerCase() === currentUsername);

                  return (
                    <tr
                      key={`${entry.userId || entry.username}-${entry.sportId || entry.sport}-${entry.rank}`}
                      className={`rounded-2xl transition-all ${
                        isCurrentUser
                          ? 'bg-blue-50 ring-1 ring-blue-400'
                          : 'bg-slate-50/70 hover:bg-slate-100'
                      }`}
                    >
                      <td className="px-3 py-3 rounded-l-2xl">
                        <span
                          className={`inline-flex w-7 h-7 rounded-lg items-center justify-center text-[11px] font-syncopate font-black ${
                            entry.rank <= 3
                              ? 'bg-amber-400 text-amber-950'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          #{entry.rank}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-xs font-medium text-slate-600 max-w-[140px] truncate" title={entry.username}>
                        {entry.username}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-syncopate font-black text-slate-900 uppercase">
                            {entry.athleteName || entry.name}
                          </span>
                          {entry.hasNationalCert && (
                            <span className="text-amber-500 text-xs" title="National Certificate Verified">
                              ⭐
                            </span>
                          )}
                          {isCurrentUser && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-600 text-white-force uppercase">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-xs font-bold text-slate-700 uppercase">
                        {entry.sport || entry.sportName}
                      </td>
                      <td className="px-3 py-3 rounded-r-2xl text-right">
                        <span className="font-syncopate font-black text-sm text-blue-600">
                          {Number(entry.finalScore ?? entry.score ?? 0).toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
