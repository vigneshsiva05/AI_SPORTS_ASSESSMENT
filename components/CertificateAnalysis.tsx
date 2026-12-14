
import React, { useState } from 'react';
import { SportConfig, CertificateRecord } from '../types';
import { verifyCertificate } from '../services/geminiService';
import { db } from '../services/databaseService';

interface Props {
  sport: SportConfig;
  onComplete: (cert: CertificateRecord, scoreBoost: number) => void;
  onBack: () => void;
}

const CertificateAnalysis: React.FC<Props> = ({ sport, onComplete, onBack }) => {
  const [form, setForm] = useState<Partial<CertificateRecord>>({
    level: 'District',
    year: 2024,
    event: '',
    certNumber: '',
    authority: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const result = await verifyCertificate(base64, file.type, {
        sport: sport.name,
        level: form.level,
        year: form.year
      });

      if (result && result.verified) {
        let boost = 0;
        if (form.level === 'National') boost = 100;
        else if (form.level === 'State') boost = 70;
        else if (form.level === 'Division') boost = 50;
        else boost = 30;

        await db.uploadCertificateSubmission({
          sportId: sport.id,
          sportName: sport.name,
          level: form.level || 'District',
          year: Number(form.year) || new Date().getFullYear(),
          event: form.event,
          certNumber: form.certNumber,
          authority: form.authority,
          verified: true,
          confidence: result.confidence,
          logic: result.logic,
          fileName: file.name,
          mimeType: file.type,
          imageBase64: base64
        });

        onComplete({
          id: Math.random().toString(36).substr(2, 9),
          ...form as CertificateRecord,
          verified: true,
          confidence: result.confidence,
          sport: sport.name
        }, boost);
        setLoading(false);
        onBack();
      } else {
        setError(result?.logic || "CERTIFICATE AUTHENTICATION FAILED – POTENTIAL TAMPERING DETECTED");
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-4xl mx-auto glass rounded-[4rem] p-16 border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)] animate-in fade-in zoom-in-95 duration-700 relative overflow-hidden min-h-[70vh]">
      {/* Background Layer */}
      <div className="absolute inset-0 z-0">
        <img src={sport.imageUrl} alt="" className="w-full h-full object-cover opacity-20 blur-3xl scale-110" />
        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      <div className="relative z-10">
        <div className="mb-12 flex justify-between items-center">
          <button onClick={onBack} className="text-white/30 hover:text-white flex items-center gap-3 transition-all font-syncopate font-black text-[10px] uppercase tracking-[0.4em] group">
            <div className="w-10 h-10 rounded-full glass flex items-center justify-center group-hover:bg-green-500/20 transition-all">✕</div>
            ABORT_VALIDATION
          </button>
          <span className="text-[10px] font-syncopate font-black text-green-400 bg-green-400/5 px-6 py-3 rounded-full uppercase tracking-[0.4em] border border-green-400/20">MODULE: CREDENTIAL_OCR</span>
        </div>

        <div className="mb-12">
          <h2 className="text-6xl font-syncopate font-black uppercase tracking-tighter italic neon-text-green mb-4">AUTH_VALIDATOR</h2>
          <p className="text-white/20 font-orbitron text-[10px] uppercase tracking-[0.6em]">Secure Multi-Layer Credential Verification</p>
        </div>
        
        {error && (
          <div className="mb-12 p-8 bg-red-500/10 border border-red-500/50 text-red-400 text-[10px] font-orbitron uppercase tracking-widest rounded-[2rem] animate-bounce">
            <span className="font-syncopate font-black text-lg block mb-2 italic tracking-tighter">AUTHENTICATION_FAILURE</span>
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-8">
            <div className="group">
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-3 ml-2">Achievement_Level</label>
              <select 
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 font-orbitron font-black text-white outline-none focus:border-green-500 transition-all appearance-none"
                value={form.level}
                onChange={e => setForm({...form, level: e.target.value as any})}
              >
                <option>National</option>
                <option>State</option>
                <option>Division</option>
                <option>District</option>
              </select>
            </div>
            
            <div className="group">
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-3 ml-2">Calendar_Year</label>
              <input 
                type="number"
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 font-orbitron font-black text-white outline-none focus:border-green-500 transition-all"
                value={form.year}
                onChange={e => setForm({...form, year: Number(e.target.value)})}
              />
            </div>

            <div className="group">
              <label className="block text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-3 ml-2">Event_Identity</label>
              <input 
                type="text"
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 font-orbitron font-black text-white outline-none focus:border-green-500 transition-all placeholder:text-white/10"
                value={form.event}
                onChange={e => setForm({...form, event: e.target.value})}
                placeholder="NATIONAL_MEET_2024"
              />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex-1 min-h-[300px]">
              {loading ? (
                <div className="w-full h-full glass rounded-[3rem] border-2 border-dashed border-green-500/40 flex flex-col items-center justify-center animate-pulse gap-6">
                   <svg className="w-16 h-16 text-green-400 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                     <path d="M12 2v4m0 12v4M2 12h4m12 12h4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                   </svg>
                   <span className="text-green-300 font-syncopate font-black text-[10px] uppercase tracking-[0.6em]">OCR_SCANNING...</span>
                </div>
              ) : (
                <label className="w-full h-full glass rounded-[3rem] border-2 border-dashed border-white/10 hover:border-green-500/50 transition-all flex flex-col items-center justify-center cursor-pointer group shadow-2xl">
                   <div className="scan-laser opacity-0 group-hover:opacity-100 transition-opacity"></div>
                   <div className="text-6xl mb-6 grayscale group-hover:grayscale-0 transition-all duration-700 transform group-hover:scale-110">📸</div>
                   <span className="text-white font-syncopate font-black uppercase tracking-[0.4em] text-[10px] italic">INJECT_CERTIFICATE_NODE</span>
                   <p className="text-[9px] font-orbitron text-white/20 mt-3 uppercase tracking-widest">Supports JPG, PNG, PDF</p>
                   <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                </label>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateAnalysis;
