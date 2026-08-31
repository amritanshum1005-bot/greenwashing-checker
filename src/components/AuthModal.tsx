import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Mail, Lock, Eye, EyeOff, Leaf, ArrowRight, LogIn, UserPlus, AlertCircle } from 'lucide-react';
import { registerUser, loginUser, socialLoginUser, TrueGreenUser } from '../lib/auth';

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
    await new Promise(r => setTimeout(r, 400));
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

  const handleSocialAuth = async (provider: 'google' | 'apple') => {
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 400));
    const result = socialLoginUser(provider);
    setLoading(false);
    reset();
    onAuthenticated(result.user);
  };

  const inputClass = `
    w-full pl-10 pr-4 py-3 rounded-2xl text-sm font-semibold outline-none
    bg-white/70 dark:bg-slate-800/70
    border border-slate-200/80 dark:border-slate-700/60
    placeholder:text-slate-400 dark:placeholder:text-slate-500
    focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400/60
    transition-all
  `;

  const renderSocialButtons = () => (
    <div className="space-y-2.5 w-full">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        disabled={loading}
        onClick={() => handleSocialAuth('google')}
        className="w-full py-3 px-4 rounded-2xl font-bold text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md hover:bg-slate-50 dark:hover:bg-slate-750 flex items-center justify-center gap-3 transition-all disabled:opacity-60"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
        </svg>
        <span>Continue with Google</span>
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="button"
        disabled={loading}
        onClick={() => handleSocialAuth('apple')}
        className="w-full py-3 px-4 rounded-2xl font-bold text-xs text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-700/60 shadow-sm hover:shadow-md flex items-center justify-center gap-3 transition-all disabled:opacity-60"
      >
        <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.85c.66-.8 1.11-1.92.99-3.04-1 .04-2.1.67-2.75 1.43-.58.67-1.09 1.76-.95 2.87 1.11.09 2.13-.57 2.71-1.26z" />
        </svg>
        <span>Continue with Apple</span>
      </motion.button>
    </div>
  );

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
            <div className="p-8 text-center space-y-5">
              <div className="inline-flex p-4 rounded-3xl bg-gradient-to-tr from-emerald-500/20 to-cyan-500/20 border border-emerald-500/20 text-emerald-500 mb-1">
                <Leaf size={36} />
              </div>
              <div>
                <h2 className="text-2xl font-black tracking-tight mb-1.5">Welcome to TrueGreen AI</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Sign in or create a profile to track your scans, earn eco badges, and save your greenwashing audit history.
                </p>
              </div>

              {/* 1-Tap Social Buttons */}
              {renderSocialButtons()}

              <div className="flex items-center gap-3 my-2">
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">or with email</span>
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => { reset(); setView('register'); }}
                  className="py-3 rounded-2xl font-bold text-xs text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all"
                >
                  <UserPlus size={15} /> Register
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={() => { reset(); setView('signin'); }}
                  className="py-3 rounded-2xl font-bold text-xs text-slate-700 dark:text-slate-200 bg-white/60 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1.5 hover:bg-white dark:hover:bg-slate-800 transition-all shadow-sm"
                >
                  <LogIn size={15} /> Sign In
                </motion.button>
              </div>

              <p className="text-[10px] text-slate-400 pt-1">
                🔒 Instant 1-Tap authentication &amp; local privacy protection.
              </p>
            </div>
          )}

          {/* SIGN IN VIEW */}
          {view === 'signin' && (
            <div className="p-8 space-y-4.5">
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                  <LogIn size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black tracking-tight">Welcome Back!</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Sign in to your TrueGreen account</p>
                </div>
              </div>

              {/* 1-Tap Social Buttons */}
              {renderSocialButtons()}

              <div className="flex items-center gap-3 my-1">
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">or use email</span>
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
              </div>

              <form onSubmit={handleSignIn} className="space-y-3">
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

              <div className="text-center pt-1 flex items-center justify-between">
                <button
                  onClick={() => setView('landing')}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  ← Back
                </button>
                <div>
                  <span className="text-xs text-slate-400">Need an account? </span>
                  <button
                    onClick={() => { reset(); setView('register'); }}
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Register
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* REGISTER VIEW */}
          {view === 'register' && (
            <div className="p-8 space-y-4.5">
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                  <UserPlus size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-black tracking-tight">Create Your Profile</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Join the TrueGreen AI community</p>
                </div>
              </div>

              {/* 1-Tap Social Buttons */}
              {renderSocialButtons()}

              <div className="flex items-center gap-3 my-1">
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">or register with email</span>
                <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
              </div>

              <form onSubmit={handleRegister} className="space-y-3">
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

              <div className="text-center pt-1 flex items-center justify-between">
                <button
                  onClick={() => setView('landing')}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  ← Back
                </button>
                <div>
                  <span className="text-xs text-slate-400">Already registered? </span>
                  <button
                    onClick={() => { reset(); setView('signin'); }}
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Sign In
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
