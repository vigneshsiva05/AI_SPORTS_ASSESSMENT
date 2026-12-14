
import React, { useState, useEffect } from 'react';
import { AthleteProfile } from '../types';
import { STATES, DISTRICTS } from '../constants';

interface Props {
  onSubmit: (data: AthleteProfile) => void;
  initialData?: AthleteProfile | null;
  defaultName?: string;
}

const ProfileForm: React.FC<Props> = ({ onSubmit, initialData, defaultName }) => {
  const [formData, setFormData] = useState<Partial<AthleteProfile>>({
    name: initialData?.name || defaultName || '',
    age: initialData?.age || 18,
    gender: initialData?.gender || 'Male',
    height: initialData?.height || 175,
    weight: initialData?.weight || 70,
    state: initialData?.state || STATES[0],
    district: initialData?.district || (DISTRICTS[STATES[0]] ? DISTRICTS[STATES[0]][0] : 'OTHER / TYPE BELOW')
  });

  const [customState, setCustomState] = useState('');
  const [customDistrict, setCustomDistrict] = useState('');
  const [isOtherState, setIsOtherState] = useState(false);
  const [isOtherDistrict, setIsOtherDistrict] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        age: initialData.age,
        gender: initialData.gender,
        height: initialData.height,
        weight: initialData.weight,
        state: initialData.state,
        district: initialData.district,
      });
    }
  }, [initialData]);

  useEffect(() => {
    setIsOtherState(formData.state === "OTHER / MANUAL ENTRY");
    setIsOtherDistrict(formData.district === "OTHER / TYPE BELOW");
  }, [formData.state, formData.district]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const finalState = isOtherState ? customState : formData.state;
    const finalDistrict = isOtherDistrict ? customDistrict : formData.district;

    if (formData.name && formData.age && formData.gender && formData.height && formData.weight && finalState && finalDistrict) {
      onSubmit({
        ...formData,
        state: finalState,
        district: finalDistrict
      } as AthleteProfile);
    } else {
      alert("PLEASE COMPLETE ALL IDENTITY PARAMETERS");
    }
  };

  const handleStateChange = (state: string) => {
    const districts = DISTRICTS[state] || [];
    setFormData({
      ...formData,
      state,
      district: districts.length > 0 ? districts[0] : "OTHER / TYPE BELOW"
    });
  };

  return (
    <div className="max-w-2xl mx-auto glass p-10 rounded-[3rem] shadow-2xl border-white/10 animate-in fade-in slide-in-from-bottom-10 duration-1000 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-10 opacity-10 floating">
        <svg className="w-24 h-24 text-blue-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" /></svg>
      </div>

      <div className="relative z-10">
        <div className="mb-10 text-center">
          <h2 className="text-4xl font-syncopate font-black uppercase tracking-tighter mb-2 italic">
            IDENTITY <span className="neon-text-blue">INITIATION</span>
          </h2>
          <p className="text-[10px] font-orbitron uppercase tracking-[0.4em] text-white/40">Secure Bio-Metric Profile Entry</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="group">
            <label className="block text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2 ml-2">Protocol: FULL_NAME</label>
            <input
              type="text" required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-blue-500 focus:bg-white/10 outline-none transition-all font-syncopate font-bold text-lg tracking-tight placeholder:text-white/10"
              placeholder="ATHLETE SIGNATURE"
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="group">
              <label className="block text-[10px] font-black text-pink-500 uppercase tracking-widest mb-2 ml-2">AGE (DECIMAL_YR)</label>
              <input
                type="number" required
                value={formData.age}
                onChange={e => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-pink-500 outline-none transition-all font-orbitron font-black text-xl"
              />
            </div>
            <div className="group">
              <label className="block text-[10px] font-black text-purple-400 uppercase tracking-widest mb-2 ml-2">GENOTYPE</label>
              <select
                value={formData.gender}
                onChange={e => setFormData({ ...formData, gender: e.target.value as any })}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-purple-500 outline-none transition-all font-orbitron font-black text-xl appearance-none"
              >
                <option value="Male">MALE_NODE</option>
                <option value="Female">FEMALE_NODE</option>
                <option value="Other">DIVERSE_NODE</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="group">
              <label className="block text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2 ml-2">HEIGHT (V_CM)</label>
              <input
                type="number" required
                value={formData.height}
                onChange={e => setFormData({ ...formData, height: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-emerald-400 outline-none transition-all font-orbitron font-black text-xl"
              />
            </div>
            <div className="group">
              <label className="block text-[10px] font-black text-amber-400 uppercase tracking-widest mb-2 ml-2">MASS (M_KG)</label>
              <input
                type="number" required
                value={formData.weight}
                onChange={e => setFormData({ ...formData, weight: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-amber-400 outline-none transition-all font-orbitron font-black text-xl"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-6">
              <div className="group">
                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 ml-2">REGIONAL_ZONE</label>
                <select
                  value={formData.state}
                  onChange={e => handleStateChange(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-indigo-500 outline-none transition-all font-orbitron font-black text-lg appearance-none"
                >
                  {STATES.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                </select>
              </div>
              <div className="group">
                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2 ml-2">LOCAL_SECTOR</label>
                <select
                  value={formData.district}
                  onChange={e => setFormData({ ...formData, district: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 focus:border-indigo-500 outline-none transition-all font-orbitron font-black text-lg appearance-none"
                >
                  {(DISTRICTS[formData.state as string] || ["OTHER / TYPE BELOW"]).map(d => <option key={d} value={d}>{d.toUpperCase()}</option>)}
                  {!DISTRICTS[formData.state as string] && <option value="OTHER / TYPE BELOW">OTHER / TYPE BELOW</option>}
                </select>
              </div>
            </div>

            {/* Dynamic Manual Entry Fields */}
            {(isOtherState || isOtherDistrict) && (
              <div className="space-y-4 animate-in slide-in-from-top-4 duration-500">
                {isOtherState && (
                  <div className="group">
                    <label className="block text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-2 ml-2">Manual State Entry</label>
                    <input
                      type="text" required
                      value={customState}
                      onChange={e => setCustomState(e.target.value)}
                      className="w-full bg-cyan-500/5 border border-cyan-500/30 rounded-2xl px-6 py-4 focus:border-cyan-500 outline-none transition-all font-syncopate font-bold text-lg"
                      placeholder="ENTER STATE NAME"
                    />
                  </div>
                )}
                {isOtherDistrict && (
                  <div className="group">
                    <label className="block text-[10px] font-black text-cyan-400 uppercase tracking-widest mb-2 ml-2">Manual District Entry</label>
                    <input
                      type="text" required
                      value={customDistrict}
                      onChange={e => setCustomDistrict(e.target.value)}
                      className="w-full bg-cyan-500/5 border border-cyan-500/30 rounded-2xl px-6 py-4 focus:border-cyan-500 outline-none transition-all font-syncopate font-bold text-lg"
                      placeholder="ENTER DISTRICT NAME"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full btn-neon text-white font-syncopate font-black py-6 rounded-[2rem] mt-10 transition-all active:scale-[0.95] text-xl italic tracking-tighter"
          >
            INITIALIZE EVAL_SEQUENCER &raquo;
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfileForm;
