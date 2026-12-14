import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AthleteProfile, AuthUser } from '../types';
import { STATES, DISTRICTS } from '../constants';
import { db } from '../services/databaseService';

interface Props {
  isDbConnected: boolean;
  dbError?: string;
  onRetryConnection?: () => Promise<{ dbConnected: boolean; backendOnline: boolean; dbError: string }>;
  onAuthSuccess: (user: AuthUser, profile?: AthleteProfile | null) => void;
}

const AuthScreen: React.FC<Props> = ({ isDbConnected, dbError = '', onRetryConnection, onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [forgotStep, setForgotStep] = useState<'request' | 'verify' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpInfo, setOtpInfo] = useState<{ message: string; devOtp?: string } | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [otpExpiresIn, setOtpExpiresIn] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const loginPasswordRef = useRef<HTMLInputElement | null>(null);
  const otpInputRef = useRef<HTMLInputElement | null>(null);
  const newPasswordRef = useRef<HTMLInputElement | null>(null);
  const verifyingOtpRef = useRef(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState<number>(18);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [height, setHeight] = useState<number>(175);
  const [weight, setWeight] = useState<number>(70);
  const [stateVal, setStateVal] = useState<string>(STATES[0]);
  const [districtVal, setDistrictVal] = useState<string>(
    DISTRICTS[STATES[0]] ? DISTRICTS[STATES[0]][0] : 'OTHER / TYPE BELOW'
  );
  const [customState, setCustomState] = useState('');
  const [customDistrict, setCustomDistrict] = useState('');
  const [isOtherState, setIsOtherState] = useState(false);
  const [isOtherDistrict, setIsOtherDistrict] = useState(false);

  const [loading, setLoading] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dbOffline, setDbOffline] = useState(!isDbConnected);

  useEffect(() => {
    setDbOffline(!isDbConnected);
  }, [isDbConnected]);

  useEffect(() => {
    setIsOtherState(stateVal === 'OTHER / MANUAL ENTRY');
    setIsOtherDistrict(districtVal === 'OTHER / TYPE BELOW');
  }, [stateVal, districtVal]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  useEffect(() => {
    if (otpExpiresIn <= 0 || mode !== 'forgot' || forgotStep !== 'verify') return;
    const t = setTimeout(() => setOtpExpiresIn((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(t);
  }, [otpExpiresIn, mode, forgotStep]);

  useEffect(() => {
    if (mode !== 'forgot') return;
    if (forgotStep === 'request') emailInputRef.current?.focus();
    else if (forgotStep === 'verify') otpInputRef.current?.focus();
    else if (forgotStep === 'reset') newPasswordRef.current?.focus();
  }, [mode, forgotStep]);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const verifyOtpCode = useCallback(
    async (rawCode: string) => {
      const cleanedEmail = email.trim().toLowerCase();
      const cleanedOtp = rawCode.trim();
      if (!/^\d{6}$/.test(cleanedOtp)) {
        setError('Please enter the 6-digit OTP.');
        return;
      }
      if (verifyingOtpRef.current) return;

      verifyingOtpRef.current = true;
      setError(null);
      setLoading(true);
      const res = await db.verifyPasswordResetOtp(cleanedEmail, cleanedOtp);
      setLoading(false);
      verifyingOtpRef.current = false;

      if (res.error || !res.ok || !res.resetToken) {
        setError(res.error || 'OTP verification failed.');
        if (res.dbOffline) setDbOffline(true);
        return;
      }

      setDbOffline(false);
      setResetToken(res.resetToken);
      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setForgotStep('reset');
    },
    [email]
  );

  const handleStateChange = (nextState: string) => {
    const districts = DISTRICTS[nextState] || [];
    setStateVal(nextState);
    setDistrictVal(districts.length > 0 ? districts[0] : 'OTHER / TYPE BELOW');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const cleanedEmail = email.trim().toLowerCase();
    const cleanedName = name.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setError('Please enter a valid Gmail address (e.g., name@gmail.com).');
      return;
    }

    if (mode === 'forgot') {
      if (forgotStep === 'request') {
        setLoading(true);
        const res = await db.sendPasswordResetOtp(cleanedEmail);
        setLoading(false);

        if (res.error || !res.ok) {
          setError(res.error || 'Could not send OTP.');
          if (res.dbOffline) setDbOffline(true);
          return;
        }

        setDbOffline(false);
        setOtp('');
        setResetToken('');
        setResendCooldown(30);
        setOtpExpiresIn(600);
        setOtpInfo({
          message: res.message || `6-digit OTP sent to ${cleanedEmail}.`,
          devOtp: res.devOtp,
        });
        setForgotStep('verify');
        return;
      }

      if (forgotStep === 'verify') {
        await verifyOtpCode(otp);
        return;
      }

      if (newPassword.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setLoading(true);
      const res = await db.resetPassword(cleanedEmail, resetToken, newPassword);
      setLoading(false);

      if (res.error || !res.ok) {
        setError(res.error || 'Could not update password.');
        if (res.dbOffline) setDbOffline(true);
        return;
      }

      setDbOffline(false);
      setMode('login');
      setForgotStep('request');
      setPassword('');
      setOtp('');
      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
      setOtpInfo(null);
      setResendCooldown(0);
      setOtpExpiresIn(0);
      setSuccessMessage(res.message || 'Password updated! Login with your new password.');
      setTimeout(() => loginPasswordRef.current?.focus(), 50);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'register') {
      const finalState = isOtherState ? customState.trim() : stateVal;
      const finalDistrict = isOtherDistrict ? customDistrict.trim() : districtVal;

      if (!cleanedName || !age || !gender || !height || !weight || !finalState || !finalDistrict) {
        setError('Please complete all Identity Initiation fields.');
        return;
      }

      setLoading(true);
      const res = await db.signup({
        name: cleanedName,
        email: cleanedEmail,
        password,
        age: Number(age),
        gender,
        height: Number(height),
        weight: Number(weight),
        state: finalState,
        district: finalDistrict,
      });
      setLoading(false);

      if (res.error || !res.user) {
        setError(res.error || 'Registration failed.');
        if (res.dbOffline) setDbOffline(true);
        return;
      }

      setDbOffline(false);
      onAuthSuccess(res.user, res.profile);
      return;
    }

    setLoading(true);
    const res = await db.login(cleanedEmail, password);
    setLoading(false);

    if (res.error || !res.user) {
      setError(res.error || 'Login failed.');
      if (res.dbOffline) setDbOffline(true);
      return;
    }

    setDbOffline(false);
    onAuthSuccess(res.user, res.profile);
  };

  const handleOfflineContinue = () => {
    const cleanedEmail = email.trim().toLowerCase() || 'athlete@gmail.com';
    const user = db.setOfflineDemoUser(cleanedEmail);
    const finalState = isOtherState ? customState.trim() || STATES[0] : stateVal;
    const finalDistrict = isOtherDistrict
      ? customDistrict.trim() || 'Sector_A'
      : districtVal;
    const offlineProfile: AthleteProfile = {
      name: name.trim() || cleanedEmail.split('@')[0],
      age: Number(age) || 18,
      gender,
      height: Number(height) || 175,
      weight: Number(weight) || 70,
      state: finalState,
      district: finalDistrict,
    };
    user.name = offlineProfile.name;
    onAuthSuccess(user, offlineProfile);
  };

  const handleResendOtp = async () => {
    setError(null);
    const cleanedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setError('Please enter a valid Gmail address.');
      return;
    }

    setLoading(true);
    const res = await db.sendPasswordResetOtp(cleanedEmail);
    setLoading(false);

    if (res.error || !res.ok) {
      setError(res.error || 'Could not resend OTP.');
      if (res.dbOffline) setDbOffline(true);
      return;
    }

    setDbOffline(false);
    setOtp('');
    setResendCooldown(30);
    setOtpExpiresIn(600);
    setOtpInfo({
      message: res.message || `New 6-digit OTP sent to ${cleanedEmail}.`,
      devOtp: res.devOtp,
    });
    otpInputRef.current?.focus();
  };

  const switchMode = (nextMode: 'login' | 'register' | 'forgot') => {
    setMode(nextMode);
    setError(null);
    setSuccessMessage(null);
    setPassword('');
    setShowPassword(false);
    if (nextMode === 'forgot') {
      setForgotStep('request');
      setOtp('');
      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
      setOtpInfo(null);
      setResendCooldown(0);
      setOtpExpiresIn(0);
      setShowNewPassword(false);
    }
  };

  return (
    <div
      className={`${
        mode === 'register' ? 'max-w-2xl' : 'max-w-xl'
      } mx-auto mt-4 animate-in fade-in slide-in-from-bottom-8 duration-700`}
    >
      <div className="glass rounded-[2.5rem] p-8 md:p-10 shadow-2xl border border-slate-200 bg-white/95 relative overflow-hidden">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 mb-4">
            <span
              className={`w-2 h-2 rounded-full ${
                isDbConnected && !dbOffline ? 'bg-green-500' : 'bg-amber-500 animate-pulse'
              }`}
            ></span>
            <span className="text-[10px] font-syncopate font-black uppercase tracking-widest text-blue-700">
              {isDbConnected && !dbOffline ? 'MongoDB Atlas Connected' : 'MongoDB Offline'}
            </span>
          </div>
          <h2 className="text-3xl font-syncopate font-black tracking-tighter italic uppercase text-slate-900">
            {mode === 'login' ? (
              'ATHLETE LOGIN'
            ) : mode === 'register' ? (
              <>
                IDENTITY <span className="neon-text-blue">INITIATION</span>
              </>
            ) : (
              <>
                RESET <span className="neon-text-blue">PASSWORD</span>
              </>
            )}
          </h2>
          <p className="text-xs text-slate-500 font-semibold mt-2">
            {mode === 'login'
              ? 'Login using your Gmail and password'
              : mode === 'register'
              ? 'Register with Gmail, Password & Biometric Profile'
              : forgotStep === 'request'
              ? 'Enter your registered Gmail to receive a 6-digit OTP'
              : forgotStep === 'verify'
              ? `Enter the 6-digit OTP sent to ${email.trim().toLowerCase()}`
              : `Enter your new password for ${email.trim().toLowerCase()}`}
          </p>
        </div>

        {mode === 'forgot' && (
          <div className="mb-6 grid grid-cols-3 gap-2 text-center">
            {[
              { id: 'request', label: '1. Gmail' },
              { id: 'verify', label: '2. Verify OTP' },
              { id: 'reset', label: '3. New Password' },
            ].map((step) => {
              const active = forgotStep === step.id;
              const completed =
                (step.id === 'request' && forgotStep !== 'request') ||
                (step.id === 'verify' && forgotStep === 'reset');
              return (
                <div
                  key={step.id}
                  className={`rounded-xl px-2 py-2 text-[10px] font-syncopate font-black uppercase tracking-wider border ${
                    active
                      ? 'bg-blue-50 border-blue-400 text-blue-700'
                      : completed
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  {step.label}
                </div>
              );
            })}
          </div>
        )}

        {successMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'register' && (
            <div>
              <label className="block text-[10px] font-syncopate font-black uppercase tracking-widest text-blue-600 mb-2">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>
          )}

          {mode === 'forgot' ? (
            <div className="space-y-5">
              {forgotStep === 'request' && (
                <div>
                  <label className="block text-[10px] font-syncopate font-black uppercase tracking-widest text-slate-500 mb-2">
                    Registered Gmail Address
                  </label>
                  <input
                    ref={emailInputRef}
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="athlete@gmail.com"
                    className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                  />
                </div>
              )}

              {forgotStep === 'verify' && (
                <div className="space-y-4">
                  {otpInfo && (
                    <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 text-xs space-y-1">
                      <p className="font-semibold">{otpInfo.message}</p>
                      {otpInfo.devOtp && (
                        <p className="font-orbitron font-black text-sm tracking-widest text-blue-700">
                          Dev Mode OTP: {otpInfo.devOtp}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-[10px] font-syncopate font-black uppercase tracking-widest text-slate-500">
                        6-Digit Gmail OTP
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setForgotStep('request');
                          setError(null);
                        }}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Change Gmail
                      </button>
                    </div>
                    <input
                      ref={otpInputRef}
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      pattern="\d{6}"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) => {
                        const nextOtp = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setOtp(nextOtp);
                        if (nextOtp.length === 6) {
                          void verifyOtpCode(nextOtp);
                        }
                      }}
                      placeholder="123456"
                      className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-center font-orbitron text-lg font-black tracking-[0.4em] text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                    />
                    <p className="text-[11px] text-slate-500 mt-1.5 text-center font-medium">
                      Tip: Enter or paste the 6-digit code — it verifies automatically.
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-semibold">
                      {otpExpiresIn > 0
                        ? `Expires in ${formatCountdown(otpExpiresIn)}`
                        : 'OTP expired — please resend'}
                    </span>
                    <button
                      type="button"
                      disabled={loading || resendCooldown > 0}
                      onClick={handleResendOtp}
                      className="font-bold text-blue-600 hover:text-blue-800 hover:underline disabled:opacity-50"
                    >
                      {resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` : 'Resend OTP'}
                    </button>
                  </div>
                </div>
              )}

              {forgotStep === 'reset' && (
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-[10px] font-syncopate font-black uppercase tracking-widest text-slate-500">
                        New Password (min 6 chars)
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((v) => !v)}
                        className="text-xs font-bold text-slate-500 hover:text-slate-800"
                      >
                        {showNewPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <input
                      ref={newPasswordRef}
                      type={showNewPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-syncopate font-black uppercase tracking-widest text-slate-500 mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                    />
                  </div>
                  <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                    <span className={newPassword.length >= 6 ? 'text-emerald-600' : 'text-slate-400'}>
                      {newPassword.length >= 6 ? '✓' : '•'} At least 6 characters
                    </span>
                    <span
                      className={
                        confirmPassword.length > 0 && newPassword === confirmPassword
                          ? 'text-emerald-600'
                          : 'text-slate-400'
                      }
                    >
                      {confirmPassword.length > 0 && newPassword === confirmPassword ? '✓' : '•'} Passwords match
                    </span>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className={mode === 'register' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-5'}>
              <div>
                <label className="block text-[10px] font-syncopate font-black uppercase tracking-widest text-slate-500 mb-2">
                  Gmail Address
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="athlete@gmail.com"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[10px] font-syncopate font-black uppercase tracking-widest text-slate-500">
                    {mode === 'register' ? 'Create Password (min 6 chars)' : 'Password'}
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                </div>
                <input
                  ref={loginPasswordRef}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-bold text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-pink-600 uppercase tracking-widest mb-2">
                    Age (Years)
                  </label>
                  <input
                    type="number"
                    required
                    min={5}
                    max={100}
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-orbitron font-bold text-slate-900 outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-purple-600 uppercase tracking-widest mb-2">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | 'Other')}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-orbitron font-bold text-slate-900 outline-none focus:border-purple-500"
                  >
                    <option value="Male">MALE</option>
                    <option value="Female">FEMALE</option>
                    <option value="Other">OTHER</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-2">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    required
                    min={50}
                    max={260}
                    value={height}
                    onChange={(e) => setHeight(Number(e.target.value))}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-orbitron font-bold text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-amber-600 uppercase tracking-widest mb-2">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    required
                    min={15}
                    max={250}
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-orbitron font-bold text-slate-900 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">
                    Regional Zone (State)
                  </label>
                  <select
                    value={stateVal}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-orbitron font-bold text-slate-900 outline-none focus:border-indigo-500"
                  >
                    {STATES.map((s) => (
                      <option key={s} value={s}>
                        {s.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-2">
                    Local Sector (District)
                  </label>
                  <select
                    value={districtVal}
                    onChange={(e) => setDistrictVal(e.target.value)}
                    className="w-full rounded-2xl border border-slate-300 bg-white px-5 py-3.5 text-sm font-orbitron font-bold text-slate-900 outline-none focus:border-indigo-500"
                  >
                    {(DISTRICTS[stateVal] || ['OTHER / TYPE BELOW']).map((d) => (
                      <option key={d} value={d}>
                        {d.toUpperCase()}
                      </option>
                    ))}
                    {!DISTRICTS[stateVal] && <option value="OTHER / TYPE BELOW">OTHER / TYPE BELOW</option>}
                  </select>
                </div>
              </div>

              {(isOtherState || isOtherDistrict) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {isOtherState && (
                    <div>
                      <label className="block text-[10px] font-black text-cyan-600 uppercase tracking-widest mb-2">
                        Manual State Entry
                      </label>
                      <input
                        type="text"
                        required
                        value={customState}
                        onChange={(e) => setCustomState(e.target.value)}
                        placeholder="Enter State"
                        className="w-full rounded-2xl border border-cyan-400 bg-cyan-50/40 px-5 py-3.5 text-sm font-bold text-slate-900 outline-none"
                      />
                    </div>
                  )}
                  {isOtherDistrict && (
                    <div>
                      <label className="block text-[10px] font-black text-cyan-600 uppercase tracking-widest mb-2">
                        Manual District Entry
                      </label>
                      <input
                        type="text"
                        required
                        value={customDistrict}
                        onChange={(e) => setCustomDistrict(e.target.value)}
                        placeholder="Enter District"
                        className="w-full rounded-2xl border border-cyan-400 bg-cyan-50/40 px-5 py-3.5 text-sm font-bold text-slate-900 outline-none"
                      />
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-neon py-4 rounded-2xl font-syncopate font-black uppercase tracking-widest text-xs shadow-lg disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Login'
              : mode === 'register'
              ? 'Register & Initialize →'
              : forgotStep === 'request'
              ? 'Send OTP to Gmail →'
              : forgotStep === 'verify'
              ? 'Verify OTP →'
              : 'Update Password →'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-200 text-center">
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline"
            >
              New athlete? Register here
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline"
            >
              {mode === 'forgot' ? 'Back to Login' : 'Already registered? Login here'}
            </button>
          )}
        </div>

        {(dbOffline || !isDbConnected) && (
          <div className="mt-5 pt-4 border-t border-amber-200 bg-amber-50/70 rounded-2xl p-4 text-left space-y-2">
            <p className="text-xs font-bold text-amber-900">
              Why MongoDB is Offline:
            </p>
            <p className="text-[11px] text-amber-800 leading-relaxed">
              {dbError && dbError.toLowerCase().includes('whitelist')
                ? 'MongoDB Atlas blocked your current IP address. Open Atlas → Security → Network Access → Add IP Address → Allow Access from Anywhere (0.0.0.0/0), then click Retry.'
                : dbError || 'Checking MongoDB Atlas connection...'}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {onRetryConnection && (
                <button
                  type="button"
                  disabled={retrying}
                  onClick={async () => {
                    setRetrying(true);
                    const res = await onRetryConnection();
                    setRetrying(false);
                    if (res.dbConnected) {
                      setDbOffline(false);
                      setError(null);
                    }
                  }}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white-force text-xs font-bold disabled:opacity-60"
                >
                  {retrying ? 'Retrying...' : 'Retry MongoDB Connection'}
                </button>
              )}
              <button
                type="button"
                onClick={handleOfflineContinue}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 underline"
              >
                Continue in Local Offline Mode
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthScreen;
