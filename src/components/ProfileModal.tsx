import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Award, Play, LogOut, LogIn, CalendarDays, ShieldCheck } from 'lucide-react';
import { TrueGreenUser } from '../lib/auth';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartQuiz: () => void;
  onLogout?: () => void;
  onOpenAuth?: () => void;
  user?: TrueGreenUser | null;
  quizScore?: number;
  unlockedBadge?: string;
  historyCount?: number;
}

export default function ProfileModal({
  isOpen,
  onClose,
  onStartQuiz,
  onLogout,
  onOpenAuth,
  user,
  quizScore = 0,
  historyCount = 0,
}: ProfileModalProps) {
  if (!isOpen) return null;

  const BADGES = [
    { title: 'Eco Detective', icon: '🕵️‍♂️', desc: 'Identified greenwashing claims', unlocked: historyCount >= 1 },
    { title: 'Greenwashing Master', icon: '🏆', desc: 'Scored 5/5 on Spot the Greenwashing Quiz', unlocked: quizScore >= 5 },
    { title: 'Cert Audit Pro', icon: '✅', desc: 'Ran 5+ greenwashing audits', unlocked: historyCount >= 5 },
    { title: 'Carbon Sentinel', icon: '🍃', desc: 'Analyzed 10+ products', unlocked: historyCount >= 10 },
  ];

  const unlockedCount = BADGES.filter(b => b.unlocked).length;
  const joinedDate = user?.joinedAt
    ? new Date(user.joinedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : null;
  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/65 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="
            relative w-full max-w-lg overflow-hidden flex flex-col
            rounded-3xl border border-white/20 dark:border-white/10
            bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl
            shadow-2xl shadow-emerald-500/10
          "
        >
          {/* Top gradient bar */}
          <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-400" />

          <div className="p-6 space-y-5 overflow-y-auto max-h-[85vh]">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3.5">
                {/* Avatar */}
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-emerald-500/25 shrink-0">
                  {initials || <User size={26} />}
                </div>
                <div>
                  <h2 className="text-xl font-black tracking-tight">
                    {user ? user.name : 'Guest Eco Explorer'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {user ? user.email : 'Not signed in • Guest Session'}
                  </p>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 mt-1 inline-block">
                    {user
                      ? unlockedCount >= 3 ? 'Level 3 • Sustainability Auditor' : unlockedCount >= 1 ? 'Level 2 • Eco Explorer' : 'Level 1 • Green Newcomer'
                      : 'Guest Mode • Sign in to save progress'}
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {/* Member Date / Guest Banner */}
            {user ? (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                <CalendarDays size={12} />
                Member since {joinedDate}
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                    <ShieldCheck size={14} className="text-emerald-500" /> Save your scan history & badges
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Create a free profile or sign in to sync your audits across devices.
                  </p>
                </div>
                <button
                  onClick={() => {
                    onClose();
                    onOpenAuth?.();
                  }}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 flex items-center gap-1.5 shrink-0 transition-all hover:scale-105"
                >
                  <LogIn size={13} /> Sign In
                </button>
              </div>
            )}

            {/* Stats Bar */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-xl font-black text-slate-800 dark:text-slate-100">{historyCount}</span>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">Scans Run</p>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                <span className="text-xl font-black text-emerald-500">{unlockedCount}</span>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">Badges Earned</p>
              </div>
              <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20">
                <span className="text-xl font-black text-cyan-500">{quizScore > 0 ? `${quizScore}/5` : 'N/A'}</span>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">Quiz Score</p>
              </div>
            </div>

            {/* Quiz Promo Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-cyan-500/15 to-emerald-500/15 border border-emerald-500/30 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">🎮 Featured Challenge</span>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">Can You Spot Greenwashing?</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Test your eco-awareness &amp; unlock exclusive badges</p>
              </div>
              <button
                onClick={() => { onClose(); onStartQuiz(); }}
                className="px-4 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 shadow-md flex items-center gap-1.5 shrink-0 transition-all hover:scale-105"
              >
                <Play size={14} fill="currentColor" /> Play Now
              </button>
            </div>

            {/* Badges Grid */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                <Award size={14} className="text-amber-500" /> Eco Badges
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                {BADGES.map((badge, i) => (
                  <div
                    key={i}
                    className={`p-3 rounded-2xl border flex items-start gap-2.5 transition-all ${
                      badge.unlocked
                        ? 'bg-white/80 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 shadow-sm'
                        : 'bg-slate-100/50 dark:bg-slate-800/30 border-dashed border-slate-300 dark:border-slate-700 opacity-45 grayscale'
                    }`}
                  >
                    <span className="text-2xl">{badge.icon}</span>
                    <div>
                      <h5 className="text-xs font-bold text-slate-800 dark:text-slate-100">{badge.title}</h5>
                      <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{badge.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Authentication / Sign In options */}
            <div className="pt-2 space-y-2 border-t border-slate-200/60 dark:border-slate-800">
              {user ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAuth?.();
                    }}
                    className="w-full py-2.5 px-3 rounded-2xl text-xs font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 bg-emerald-500/5 hover:bg-emerald-500/10 flex items-center justify-center gap-2 transition-all"
                  >
                    <LogIn size={14} />
                    Sign In / Switch Account
                  </button>
                  <button
                    onClick={onLogout}
                    className="w-full py-2.5 px-3 rounded-2xl text-xs font-bold text-red-500 dark:text-red-400 border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 flex items-center justify-center gap-2 transition-all"
                  >
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    onClose();
                    onOpenAuth?.();
                  }}
                  className="w-full py-3 rounded-2xl text-xs font-extrabold text-white bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-500 hover:brightness-110 shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
                >
                  <LogIn size={16} />
                  Sign In to TrueGreen AI / Create Account
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
