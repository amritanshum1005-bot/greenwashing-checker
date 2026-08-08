import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Mail, Lock, Eye, EyeOff, Leaf, ArrowRight, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { registerUser, loginUser, TrueGreenUser } from '../lib/auth';

type AuthView = 'landing' | 'signin' | 'register';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated: (user: TrueGreenUser) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthenticated }: AuthModalProps) {
  const [view, setView] = useState<AuthView>('landing');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const reset = () => {
    setName(''); setEmail(''); setPassword('');
    setError(''); setShowPassword(false);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 400)); // subtle UX delay
    const result = loginUser(email, password);
    setLoading(false);
    if (!result.ok) { setError(result.error!); return; }
    reset();
    onAuthenticated(result.user!);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password) { setError('Please fill in all fields.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const result = registerUser(name, email, password);
    setLoading(false);
    if (!result.ok) { setError(result.error!); return; }
    reset();
    onAuthenticated(result.user!);
  };

  const inputClass = `
    w-full pl-10 pr-4 py-3 rounded-2xl text-sm font-semibold outline-none
    bg-white/70 dark:bg-slate-800/70
    border border-slate-200/80 dark:border-slate-700/60
    placeholder:text-slate-400 dark:placeholder:text-slate-500
    focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400/60
    transition-all
  `;

  return (
    <AnimatePresence mode="wait">
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-md">
        <motion.div
          key={view}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="
            relative w-full max-w-md overflow-hidden
            rounded-3xl border border-white/20 dark:border-white/10
            bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl
            shadow-2xl shadow-emerald-500/10
          "
        >
          {/* Top gradient accent */}
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-400" />

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all z-10"
          >
            <X size={18} />
          </button>

          {/* LANDING VIEW */}
          {view === 'landing' && (
            <div className="p-8 text-center space-y-6">
              <div className="inline-flex p-4 rounded-3xl bg-gradient-to-tr from-emerald-500/20 to-cyan-500/20 border border-emerald-500/20 text-emerald-500 mb-2">
                <Leaf size={36} />
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight mb-2">Welcome to TrueGreen AI</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Sign in or create a free profile to track your scans, earn eco badges, and save your greenwashing audit history.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => { reset(); setView('register'); }}
                  className="w-full py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
                >
                  <UserPlus size={18} />
                  Create a Profile — It's Free
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => { reset(); setView('signin'); }}
                  className="w-full py-3.5 rounded-2xl font-bold text-sm text-slate-700 dark:text-slate-200 bg-white/60 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 hover:bg-white dark:hover:bg-slate-800 transition-all shadow-sm"
                >
                  <LogIn size={18} />
                  Sign In to Existing Account
                </motion.button>
              </div>

              <p className="text-[11px] text-slate-400">
                All data is stored locally on your device. No external servers required.
              </p>
            </div>
          )}

          {/* SIGN IN VIEW */}
          {view === 'signin' && (
            <div className="p-8 space-y-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                  <LogIn size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black tracking-tight">Welcome Back!</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Sign in to your TrueGreen account</p>
                </div>
              </div>

              <form onSubmit={handleSignIn} className="space-y-3.5">
                {/* Email */}
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className={inputClass}
                    autoComplete="email"
                  />
                </div>
                {/* Password */}
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className={inputClass + ' pr-11'}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold"
                    >
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="w-full py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                    />
                  ) : (
                    <>Sign In <ArrowRight size={16} /></>
                  )}
                </motion.button>
              </form>

              <div className="text-center pt-1">
                <span className="text-xs text-slate-400">Don't have an account? </span>
                <button
                  onClick={() => { reset(); setView('register'); }}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Create Profile
                </button>
              </div>

              <button
                onClick={() => setView('landing')}
                className="w-full text-[11px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-center"
              >
                ← Back
              </button>
            </div>
          )}

          {/* REGISTER VIEW */}
          {view === 'register' && (
            <div className="p-8 space-y-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                  <UserPlus size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black tracking-tight">Create Your Profile</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Join the TrueGreen AI community</p>
                </div>
              </div>

              <form onSubmit={handleRegister} className="space-y-3.5">
                {/* Name */}
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className={inputClass}
                    autoComplete="name"
                  />
                </div>
                {/* Email */}
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className={inputClass}
                    autoComplete="email"
                  />
                </div>
                {/* Password */}
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className={inputClass + ' pr-11'}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Error */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold"
                    >
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      {error}
                    </motion.div>
                  )}
                </AnimatePresence>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="w-full py-3.5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                    />
                  ) : (
                    <>Create Profile <ArrowRight size={16} /></>
                  )}
                </motion.button>
              </form>

              <div className="text-center pt-1">
                <span className="text-xs text-slate-400">Already have an account? </span>
                <button
                  onClick={() => { reset(); setView('signin'); }}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Sign In
                </button>
              </div>

              <button
                onClick={() => setView('landing')}
                className="w-full text-[11px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors text-center"
              >
                ← Back
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
