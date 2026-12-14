import { AthleteProfile, AnalysisState, HistoryRecord, AuthUser, LeaderboardEntry } from '../types';

const STORAGE_KEYS = {
  TOKEN: 'sports_ai_token',
  USER: 'sports_ai_user',
  PROFILE: 'sports_ai_profile',
  HISTORY: 'sports_ai_history',
  ANALYSIS: 'sports_ai_analysis',
};

// Target Express backend directly on port 5000 in development, or /api in production
const API_BASE =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000/api'
    : '/api';

const getToken = (): string | null => localStorage.getItem(STORAGE_KEYS.TOKEN);

const authHeaders = (): Record<string, string> => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const postAuthJson = async <T extends Record<string, any>>(
  path: string,
  payload: Record<string, unknown>,
  fallbackError: string
): Promise<(T & { error?: string; dbOffline?: boolean })> => {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      return { error: data.error || fallbackError, dbOffline: res.status === 503 } as T & {
        error?: string;
        dbOffline?: boolean;
      };
    }
    return data as T;
  } catch {
    return { error: 'Backend server unreachable', dbOffline: true } as T & {
      error?: string;
      dbOffline?: boolean;
    };
  }
};

export const db = {
  // Check health and MongoDB connection status
  getHealth: async (): Promise<{ dbConnected: boolean; backendOnline: boolean; dbError: string }> => {
    try {
      const response = await fetch(`${API_BASE}/health`, { signal: AbortSignal.timeout(3000) });
      if (response.ok) {
        const data = await response.json();
        return {
          dbConnected: !!data.dbConnected,
          backendOnline: true,
          dbError: data.dbError || '',
        };
      }
      return { dbConnected: false, backendOnline: true, dbError: `Backend returned HTTP ${response.status}` };
    } catch {
      console.warn('[DB Service] Backend API not reached, using local fallback.');
      return { dbConnected: false, backendOnline: false, dbError: 'Express backend server is not reachable on port 5000.' };
    }
  },

  reconnectDb: async (): Promise<{ dbConnected: boolean; backendOnline: boolean; dbError: string }> => {
    try {
      const response = await fetch(`${API_BASE}/health/reconnect`, {
        method: 'POST',
        signal: AbortSignal.timeout(7000),
      });
      if (response.ok) {
        const data = await response.json();
        return {
          dbConnected: !!data.dbConnected,
          backendOnline: true,
          dbError: data.dbError || '',
        };
      }
      return { dbConnected: false, backendOnline: true, dbError: `Backend returned HTTP ${response.status}` };
    } catch {
      return { dbConnected: false, backendOnline: false, dbError: 'Express backend server is not reachable on port 5000.' };
    }
  },

  connect: async (): Promise<boolean> => {
    const health = await db.getHealth();
    return health.dbConnected;
  },

  getStoredAuth: (): { token: string | null; user: AuthUser | null } => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const rawUser = localStorage.getItem(STORAGE_KEYS.USER);
    return {
      token,
      user: rawUser ? JSON.parse(rawUser) : null,
    };
  },

  setOfflineDemoUser: (email: string): AuthUser => {
    const user: AuthUser = { id: `offline-${Date.now()}`, email: email.trim().toLowerCase() };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    return user;
  },

  logout: (): void => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    localStorage.removeItem(STORAGE_KEYS.ANALYSIS);
  },

  checkEmail: async (email: string): Promise<{ exists?: boolean; error?: string; dbOffline?: boolean }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/check-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { error: data.error || 'Could not check Gmail', dbOffline: res.status === 503 };
      }
      return { exists: !!data.exists };
    } catch {
      return { error: 'Backend server unreachable', dbOffline: true };
    }
  },

  signup: async (payload: {
    name: string;
    email: string;
    password: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    height: number;
    weight: number;
    state: string;
    district: string;
  }): Promise<{ user?: AuthUser; profile?: AthleteProfile | null; error?: string; dbOffline?: boolean }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return { error: data.error || 'Sign up failed', dbOffline: res.status === 503 };
      }
      localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
      if (data.profile) {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(data.profile));
      }
      return { user: data.user, profile: data.profile || null };
    } catch {
      return { error: 'Backend server unreachable', dbOffline: true };
    }
  },

  login: async (
    email: string,
    password: string
  ): Promise<{ user?: AuthUser; profile?: AthleteProfile | null; error?: string; dbOffline?: boolean }> => {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { error: data.error || 'Login failed', dbOffline: res.status === 503 };
      }
      localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
      if (data.profile) {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(data.profile));
      }
      return { user: data.user, profile: data.profile || null };
    } catch {
      return { error: 'Backend server unreachable', dbOffline: true };
    }
  },

  sendPasswordResetOtp: async (
    email: string
  ): Promise<{
    ok?: boolean;
    deliveryMode?: 'email' | 'dev';
    devOtp?: string;
    message?: string;
    error?: string;
    dbOffline?: boolean;
  }> => postAuthJson('/auth/forgot-password/send-otp', { email }, 'Failed to send OTP'),

  verifyPasswordResetOtp: async (
    email: string,
    otp: string
  ): Promise<{
    ok?: boolean;
    resetToken?: string;
    message?: string;
    error?: string;
    dbOffline?: boolean;
  }> => postAuthJson('/auth/forgot-password/verify-otp', { email, otp }, 'Failed to verify OTP'),

  resetPassword: async (
    email: string,
    resetToken: string,
    newPassword: string
  ): Promise<{
    ok?: boolean;
    message?: string;
    error?: string;
    dbOffline?: boolean;
  }> =>
    postAuthJson(
      '/auth/forgot-password/reset-password',
      { email, resetToken, newPassword },
      'Failed to update password'
    ),

  verifySession: async (): Promise<AuthUser | null> => {
    const token = getToken();
    if (!token) return null;
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { ...authHeaders() },
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) {
        if (res.status === 401) {
          db.logout();
        }
        return null;
      }
      const data = await res.json();
      if (data.user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
        return data.user;
      }
      return null;
    } catch {
      return db.getStoredAuth().user;
    }
  },

  getProfile: async (): Promise<AthleteProfile | null> => {
    try {
      const response = await fetch(`${API_BASE}/profile`, {
        headers: { ...authHeaders() },
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        const data = await response.json();
        if (data && data.name) {
          localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(data));
          return data;
        }
        return null;
      }
    } catch (err) {
      console.warn('[DB Service] Fetch profile failed, falling back to localStorage', err);
    }

    const localData = localStorage.getItem(STORAGE_KEYS.PROFILE);
    return localData ? JSON.parse(localData) : null;
  },

  saveProfile: async (profile: AthleteProfile): Promise<void> => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));

    try {
      const res = await fetch(`${API_BASE}/profile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(profile),
      });

      if (!res.ok) {
        console.error('[DB Service] Server returned error saving profile:', res.status, await res.text());
      } else {
        const saved = await res.json();
        console.log('[DB Service] Successfully saved profile to MongoDB:', saved);
      }
    } catch (err) {
      console.warn('[DB Service] Save profile to MongoDB failed, saved locally', err);
    }
  },

  getHistory: async (): Promise<HistoryRecord[]> => {
    try {
      const response = await fetch(`${API_BASE}/history`, {
        headers: { ...authHeaders() },
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(data));
          return data;
        }
      }
    } catch (err) {
      console.warn('[DB Service] Fetch history failed, falling back to localStorage', err);
    }

    const localData = localStorage.getItem(STORAGE_KEYS.HISTORY);
    return localData ? JSON.parse(localData) : [];
  },

  saveHistory: async (history: HistoryRecord[]): Promise<void> => {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));

    try {
      await fetch(`${API_BASE}/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(history),
      });
    } catch (err) {
      console.warn('[DB Service] Save history to MongoDB failed, saved locally', err);
    }
  },

  getAnalysis: async (): Promise<AnalysisState | null> => {
    try {
      const response = await fetch(`${API_BASE}/analysis`, {
        headers: { ...authHeaders() },
        signal: AbortSignal.timeout(3000),
      });
      if (response.ok) {
        const data = await response.json();
        if (data) {
          localStorage.setItem(STORAGE_KEYS.ANALYSIS, JSON.stringify(data));
          return data;
        }
        return null;
      }
    } catch (err) {
      console.warn('[DB Service] Fetch analysis failed, falling back to localStorage', err);
    }

    const localData = localStorage.getItem(STORAGE_KEYS.ANALYSIS);
    return localData ? JSON.parse(localData) : null;
  },

  saveAnalysis: async (analysis: AnalysisState): Promise<void> => {
    localStorage.setItem(STORAGE_KEYS.ANALYSIS, JSON.stringify(analysis));

    try {
      await fetch(`${API_BASE}/analysis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify(analysis),
      });
    } catch (err) {
      console.warn('[DB Service] Save analysis to MongoDB failed, saved locally', err);
    }
  },

  uploadVideoSubmission: async (
    file: File,
    meta: {
      sportId: string;
      sportName: string;
      taskId: string;
      taskName: string;
      result: number;
      score: number;
      logic: string;
      subMetrics?: Record<string, any>;
    }
  ): Promise<{ ok: boolean; videoUrl?: string; storageProvider?: string; uploadDate?: string; error?: string }> => {
    if (!getToken()) return { ok: false, error: 'Not authenticated' };
    try {
      const payloadMeta = encodeURIComponent(
        JSON.stringify({
          ...meta,
          fileName: file.name,
          mimeType: file.type || 'video/mp4',
        })
      );
      const res = await fetch(`${API_BASE}/media/video`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'X-Video-Meta': payloadMeta,
          ...authHeaders(),
        },
        body: file,
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Video upload failed' };
      }
      return {
        ok: true,
        videoUrl: data.videoUrl,
        storageProvider: data.storageProvider,
        uploadDate: data.uploadDate,
      };
    } catch (err) {
      console.warn('[DB Service] Video upload to MongoDB failed:', err);
      return { ok: false, error: 'Video upload failed' };
    }
  },

  uploadCertificateSubmission: async (payload: {
    sportId: string;
    sportName: string;
    level: string;
    year: number;
    event?: string;
    certNumber?: string;
    authority?: string;
    verified: boolean;
    confidence?: number;
    logic?: string;
    fileName?: string;
    mimeType?: string;
    imageBase64?: string;
  }): Promise<boolean> => {
    if (!getToken()) return false;
    try {
      const res = await fetch(`${API_BASE}/media/certificate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(payload),
      });
      return res.ok;
    } catch (err) {
      console.warn('[DB Service] Certificate upload to MongoDB failed:', err);
      return false;
    }
  },

  getLeaderboard: async (sportId: string): Promise<LeaderboardEntry[] | null> => {
    try {
      const res = await fetch(`${API_BASE}/leaderboard?sportId=${encodeURIComponent(sportId)}`, {
        signal: AbortSignal.timeout(3000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data) ? data : null;
    } catch {
      return null;
    }
  },

  saveAssessment: async (payload: {
    sportId: string;
    sport: string;
    assessmentType: string;
    videoUrl?: string;
    storageProvider?: string;
    uploadDate?: string;
    physicalScore: number;
    mentalScore: number;
    certificateScore: number;
    finalScore: number;
    category: string;
    hasNationalCert: boolean;
    tasks?: Record<string, any>;
  }): Promise<boolean> => {
    if (!getToken()) return false;
    try {
      const res = await fetch(`${API_BASE}/assessments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(payload),
      });
      return res.ok;
    } catch (err) {
      console.warn('[DB Service] Save assessment failed:', err);
      return false;
    }
  },

  saveLeaderboardScore: async (payload: {
    sportId: string;
    sportName: string;
    name: string;
    district: string;
    state: string;
    score: number;
    physicalScore: number;
    mentalScore: number;
    certificateScore: number;
    category: string;
    hasNationalCert: boolean;
  }): Promise<boolean> => {
    if (!getToken()) return false;
    try {
      const res = await fetch(`${API_BASE}/leaderboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(payload),
      });
      return res.ok;
    } catch (err) {
      console.warn('[DB Service] Save leaderboard failed:', err);
      return false;
    }
  },

  purge: async (): Promise<void> => {
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    localStorage.removeItem(STORAGE_KEYS.ANALYSIS);

    try {
      await fetch(`${API_BASE}/purge`, {
        method: 'DELETE',
        headers: { ...authHeaders() },
      });
    } catch (err) {
      console.warn('[DB Service] Purge from MongoDB failed, cleared locally', err);
    }
  },
};
