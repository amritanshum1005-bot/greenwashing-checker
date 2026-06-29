/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { User, Info, Share2, Leaf, Mic, Clock, CheckCircle2, AlertTriangle, Check, X, ShieldAlert, ShieldCheck } from 'lucide-react';
import { generatePDF } from './lib/pdf_generator';
import FloatingParticles from './components/FloatingParticles';
import ScoreModal from './components/ScoreModal';
import Chat from './components/Chat';
import HistoryLog from './components/HistoryLog';
import RiskGauge from './components/RiskGauge';
import Confetti from './components/Confetti';
import { resizeImage } from './utils/imageUtils';

async function fetchWithRetry(url: string, options: RequestInit, retries = 5, delay = 2000): Promise<Response> {
  try {
    const response = await fetch(url, options);
    if (response.status === 503 && retries > 0) {
      console.warn(`503 received, retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return fetchWithRetry(url, options, retries - 1, delay * 2);
    }
    return response;
  } catch (error) {
    if (retries > 0) {
      console.warn(`Error received, retrying in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return fetchWithRetry(url, options, retries - 1, delay * 2);
    }
    throw error;
  }
}

type Alternative = {
  name: string;
  brand: string;
  certifications: string[];
  reason: string;
};

type AnalysisResult = {
  claims_found: string[];
  certifications_found: string[];
  risk_score: 'Low' | 'Medium' | 'High';
  warning_message?: string;
  description?: string;
  explanation?: string;
  alternatives?: Alternative[];
  detected_language?: string;
  timestamp: number;
};

type BrandAssessment = {
  brand_name: string;
  trust_score: number;
  status: 'Trusted' | 'Moderate' | 'Warning';
  summary: string;
  pros: string[];
  cons: string[];
  verified_certifications: string[];
  timestamp: number;
};

const LANGUAGE_FLAGS: Record<string, string> = {
  english: '🇺🇸 English',
  hindi: '🇮🇳 Hindi',
  spanish: '🇪🇸 Spanish',
  french: '🇫🇷 French',
  german: '🇩🇪 German',
  italian: '🇮🇹 Italian',
  japanese: '🇯🇵 Japanese',
  chinese: '🇨🇳 Chinese',
  portuguese: '🇵🇹 Portuguese',
  russian: '🇷🇺 Russian',
  arabic: '🇸🇦 Arabic',
  korean: '🇰🇷 Korean'
};

function getLanguageDisplay(langStr?: string): string {
  if (!langStr) return '';
  const clean = langStr.trim().toLowerCase();
  for (const key of Object.keys(LANGUAGE_FLAGS)) {
    if (clean.includes(key)) {
      return LANGUAGE_FLAGS[key];
    }
  }
  return langStr;
}

const BrandScoreRing = ({ score, status }: { score: number; status: string }) => {
  const colorMap = {
    Trusted: { stroke: '#10b981', text: 'text-emerald-500', bg: 'from-emerald-500/10 to-emerald-500/5' },
    Moderate: { stroke: '#f59e0b', text: 'text-amber-500', bg: 'from-amber-500/10 to-amber-500/5' },
    Warning: { stroke: '#ef4444', text: 'text-red-500', bg: 'from-red-500/10 to-red-500/5' },
  };
  const c = colorMap[status as 'Trusted' | 'Moderate' | 'Warning'] || colorMap.Moderate;
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2 select-none">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-200/55 dark:text-slate-700/55"
          />
          <motion.circle
            cx="64"
            cy="64"
            r={radius}
            stroke={c.stroke}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold tracking-tight" style={{ color: c.stroke }}>{score}</span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">trust score</span>
        </div>
      </div>
      <span className={`px-3.5 py-1 rounded-full text-[11px] font-bold ${c.text} bg-gradient-to-r ${c.bg} border border-current/20 shadow-sm`}>
        {status}
      </span>
    </div>
  );
};

// ── Glassmorphism card ──────────────────────────────────────────
const GlassCard = ({
  children,
  className = '',
  accent,
  overflowVisible = false,
}: {
  children: React.ReactNode;
  className?: string;
  accent?: 'emerald' | 'amber' | 'red' | 'indigo';
  overflowVisible?: boolean;
}) => {
  const accentClasses = {
    emerald: 'before:from-emerald-500/20 before:to-emerald-500/0',
    amber: 'before:from-amber-500/20 before:to-amber-500/0',
    red: 'before:from-red-500/20 before:to-red-500/0',
    indigo: 'before:from-indigo-500/20 before:to-indigo-500/0',
  };
  return (
    <div
      className={`
        glass-card relative ${overflowVisible ? 'overflow-visible' : 'overflow-hidden'}
        rounded-3xl border border-white/20 dark:border-white/10
        bg-white/60 dark:bg-slate-900/60
        backdrop-blur-xl backdrop-saturate-150
        shadow-glass
        ${accent ? `before:absolute before:inset-0 before:bg-gradient-to-br ${accentClasses[accent]} before:pointer-events-none` : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default function App() {
  const [description, setDescription] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [isHistoryLogOpen, setIsHistoryLogOpen] = useState(false);
  const [isChartVisible, setIsChartVisible] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const inputSectionRef = useRef<HTMLDivElement>(null);
  const [isUploadMenuOpen, setIsUploadMenuOpen] = useState(false);
  const uploadMenuRef = useRef<HTMLDivElement>(null);
  const chatSectionRef = useRef<HTMLDivElement>(null);
  const [restrictedAreas, setRestrictedAreas] = useState<DOMRect[]>([]);

  // Brand Assessment states
  const [activeTab, setActiveTab] = useState<'product' | 'brand'>('product');
  const [brandName, setBrandName] = useState('');
  const [brandResult, setBrandResult] = useState<BrandAssessment | null>(null);
  const [brandLoading, setBrandLoading] = useState(false);

  const triggerBrandAssess = async (name: string) => {
    if (!name.trim()) return;
    setBrandLoading(true);
    setBrandResult(null);
    try {
      const response = await fetchWithRetry('/api/brand-assess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandName: name }),
      });
      const res = await response.json();
      if (response.ok) {
        setBrandResult({ ...res, timestamp: Date.now() });
      } else {
        console.error(res.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBrandLoading(false);
    }
  };

  useEffect(() => {
    const updateAreas = () => {
      const rects: DOMRect[] = [];
      if (inputSectionRef.current) rects.push(inputSectionRef.current.getBoundingClientRect());
      if (chatSectionRef.current) rects.push(chatSectionRef.current.getBoundingClientRect());
      setRestrictedAreas(rects);
    };
    updateAreas();
    window.addEventListener('resize', updateAreas);
    return () => window.removeEventListener('resize', updateAreas);
  }, []);

  // Close upload menu on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (uploadMenuRef.current && !uploadMenuRef.current.contains(e.target as Node)) {
        setIsUploadMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.lang = 'en-US';
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setDescription((prev) => prev + (prev ? ' ' : '') + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Confetti burst on Low Risk result
  useEffect(() => {
    if (result?.risk_score === 'Low') {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3500);
    }
  }, [result]);

  const analyze = async () => {
    setLoading(true);
    setResult(null);
    const response = await fetchWithRetry('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description }),
    });
    const res = await response.json();
    if (response.ok) {
      setResult({ ...res, timestamp: Date.now() });
      setHistory(prev => [...prev, { ...res, timestamp: Date.now() }]);
    } else {
      console.error(res.error);
    }
    setLoading(false);
  };

  const handleImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const resizedBlob = await resizeImage(file, 800, 800);
    const formData = new FormData();
    formData.append('image', resizedBlob, file.name);

    const response = await fetchWithRetry('/api/analyze-image', {
      method: 'POST',
      body: formData,
    });
    const res = await response.json();
    if (response.ok) {
      setResult({ ...res, timestamp: Date.now() });
      setHistory(prev => [...prev, { ...res, timestamp: Date.now() }]);
      if (res.description) setDescription(res.description);
    } else {
      console.error(res.error);
    }
    setLoading(false);
  };

  const chartData = [
    { name: 'Low', value: history.filter(r => r.risk_score === 'Low').length, color: '#10b981' },
    { name: 'Medium', value: history.filter(r => r.risk_score === 'Medium').length, color: '#f59e0b' },
    { name: 'High', value: history.filter(r => r.risk_score === 'High').length, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const resultAccent = result
    ? result.risk_score === 'Low' ? 'emerald'
      : result.risk_score === 'Medium' ? 'amber'
        : 'red'
    : undefined;

  // Staggered list item variant
  const listItem = {
    hidden: { opacity: 0, x: -16 },
    show: { opacity: 1, x: 0 },
  };
  const listContainer = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
  };

  return (
    <div className="min-h-screen transition-colors duration-300">
      <FloatingParticles restrictedAreas={restrictedAreas} theme={theme} />
      <Confetti active={showConfetti} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="min-h-screen p-6 md:p-12 font-sans text-slate-900 dark:text-slate-100"
      >
        <div className="max-w-7xl mx-auto">
          {/* ── Header ─────────────────────────────────────────── */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-10 flex justify-between items-center"
          >
            <div>
              <h1 className="text-4xl font-bold tracking-tight flex items-center gap-3">
                <motion.span
                  animate={{ rotate: [0, 10, -5, 0], scale: [1, 1.15, 1] }}
                  transition={{ repeat: Infinity, repeatDelay: 4, duration: 0.7 }}
                >
                  <Leaf className="text-emerald-500" />
                </motion.span>
                <motion.span
                  className="inline-flex overflow-hidden"
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } },
                  }}
                >
                  {'TrueGreen AI'.split('').map((char, i) => (
                    <motion.span
                      key={i}
                      className={`bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-500 bg-clip-text text-transparent`}
                      style={{ display: char === ' ' ? 'inline' : 'inline-block' }}
                      variants={{
                        hidden: { opacity: 0, y: 24, scale: 0.7, rotate: -8 },
                        visible: {
                          opacity: 1, y: 0, scale: 1, rotate: 0,
                          transition: { type: 'spring', stiffness: 320, damping: 18 },
                        },
                      }}
                      whileHover={{
                        scale: 1.25,
                        color: '#34d399',
                        transition: { duration: 0.15 },
                      }}
                    >
                      {char === ' ' ? '\u00a0' : char}
                    </motion.span>
                  ))}
                </motion.span>
              </h1>
              <p className="text-slate-500 dark:text-slate-400 font-medium mt-2">
                Verify Before You Buy
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className="px-4 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105"
              >
                {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
              </button>
              <button
                className="px-4 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105 flex items-center gap-2"
                onClick={() => setIsHistoryLogOpen(true)}
              >
                <Clock size={14} /> History
              </button>
              <button className="px-4 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105 flex items-center gap-2">
                <User size={14} /> Profile
              </button>
            </div>
          </motion.header>

          {/* ── Main grid ──────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Input card */}
            <GlassCard accent="indigo" className="p-8 flex flex-col h-full" overflowVisible>
              {/* Tab Selector */}
              <div className="flex gap-2 mb-6 border-b border-white/20 dark:border-white/10 pb-4 select-none">
                <button
                  onClick={() => setActiveTab('product')}
                  className={`px-4.5 py-2 rounded-2xl text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] ${
                    activeTab === 'product'
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-md shadow-emerald-500/15'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-white/30 dark:hover:bg-slate-800/30'
                  }`}
                >
                  🍃 Product Analyzer
                </button>
                <button
                  onClick={() => setActiveTab('brand')}
                  className={`px-4.5 py-2 rounded-2xl text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] ${
                    activeTab === 'brand'
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-md shadow-emerald-500/15'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-white/30 dark:hover:bg-slate-800/30'
                  }`}
                >
                  🏢 Brand Checker
                </button>
              </div>

              {activeTab === 'product' ? (
                <div ref={inputSectionRef} className="flex flex-col flex-1">
                  <h2 className="text-xl font-bold mb-4">Input Description</h2>
                  <textarea
                    className="
                      w-full flex-grow p-4 mb-4 rounded-2xl outline-none
                      bg-white/50 dark:bg-slate-800/50
                      border border-white/40 dark:border-white/10
                      backdrop-blur-sm
                      placeholder:text-slate-400 dark:placeholder:text-slate-500
                      focus:ring-2 focus:ring-emerald-400/60 focus:border-emerald-400/40
                      transition-all resize-none min-h-[160px]
                    "
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Paste product description here (supports English, Hindi, Spanish, French, etc.)..."
                  />
                  <div className="flex gap-3 flex-wrap">
                    {/* Hidden file inputs */}
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                    <input type="file" ref={cameraInputRef} onChange={handleImageUpload} accept="image/*" capture="environment" className="hidden" />

                    {/* Upload split button with Gallery and Camera options */}
                    <div className="relative" ref={uploadMenuRef}>
                      <motion.button
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setIsUploadMenuOpen(prev => !prev)}
                        className="px-5 py-2.5 glass-btn rounded-2xl font-bold text-indigo-700 dark:text-indigo-300 text-sm flex items-center gap-2"
                      >
                        📸 Upload
                        <motion.span
                          animate={{ rotate: isUploadMenuOpen ? 0 : 180 }}
                          transition={{ duration: 0.2 }}
                          className="inline-block leading-none"
                        >
                          ▴
                        </motion.span>
                      </motion.button>

                      <AnimatePresence>
                        {isUploadMenuOpen && (
                          <motion.div
                            initial={{ opacity: 0, y: 6, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.96 }}
                            transition={{ duration: 0.18, ease: 'easeOut' }}
                            className="absolute left-0 bottom-full mb-2 z-50 min-w-[160px] glass-card bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-glass border border-white/30 dark:border-white/10 overflow-hidden"
                          >
                            <button
                              onClick={() => { fileInputRef.current?.click(); setIsUploadMenuOpen(false); }}
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60 transition-colors"
                            >
                              <span className="text-lg">🖼️</span>
                              <span>Gallery</span>
                            </button>
                            <div className="h-px bg-white/20 dark:bg-white/10 mx-3" />
                            <button
                              onClick={() => { cameraInputRef.current?.click(); setIsUploadMenuOpen(false); }}
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60 transition-colors"
                            >
                              <span className="text-lg">📷</span>
                              <span>Camera</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={toggleListening}
                      className={`px-4 py-2.5 rounded-2xl font-bold transition-all text-sm ${isListening
                          ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/40'
                          : 'glass-btn text-emerald-700 dark:text-emerald-300'
                        }`}
                    >
                      <Mic size={18} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      onClick={analyze}
                      disabled={loading}
                      className="
                        flex-grow py-2.5 rounded-2xl font-bold text-sm text-white
                        bg-gradient-to-r from-emerald-500 to-cyan-500
                        hover:from-emerald-400 hover:to-cyan-400
                        shadow-lg shadow-emerald-500/30
                        disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none
                        flex items-center justify-center gap-2 transition-all
                      "
                    >
                      {loading && (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                        />
                      )}
                      {loading ? 'Analyzing...' : '✦ Analyze'}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => { setDescription(''); setResult(null); }}
                      className="px-4 py-2.5 glass-btn rounded-2xl font-bold text-sm text-slate-600 dark:text-slate-300"
                    >
                      Reset
                    </motion.button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col flex-1 justify-between">
                  <div>
                    <h2 className="text-xl font-bold mb-2">Assess Brand Trustworthiness</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
                      Enter a brand name to analyze its credibility, ESG track record, greenwashing history, and verified ecological certifications.
                    </p>
                    <input
                      type="text"
                      className="
                        w-full p-4 mb-5 rounded-2xl outline-none text-sm
                        bg-white/50 dark:bg-slate-800/50
                        border border-white/40 dark:border-white/10
                        backdrop-blur-sm
                        placeholder:text-slate-400 dark:placeholder:text-slate-500
                        focus:ring-2 focus:ring-emerald-400/60 focus:border-emerald-400/40
                        transition-all
                      "
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && triggerBrandAssess(brandName)}
                      placeholder="e.g. Patagonia, H&M, Seventh Generation, Zara..."
                    />

                    {/* Quick-select chips */}
                    <div className="mb-6 select-none">
                      <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2.5">Popular Brands</span>
                      <div className="flex flex-wrap gap-2">
                        {["Patagonia", "Seventh Generation", "Method", "Zara", "H&M", "Coca-Cola"].map((b) => (
                          <button
                            key={b}
                            onClick={() => {
                              setBrandName(b);
                              triggerBrandAssess(b);
                            }}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/40 dark:bg-slate-800/40 hover:bg-emerald-500/10 dark:hover:bg-emerald-500/10 hover:text-emerald-600 border border-white/40 dark:border-white/10 transition-all hover:scale-[1.03]"
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <motion.button
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      onClick={() => triggerBrandAssess(brandName)}
                      disabled={brandLoading || !brandName.trim()}
                      className="
                        flex-grow py-3 rounded-2xl font-bold text-sm text-white
                        bg-gradient-to-r from-emerald-500 to-cyan-500
                        hover:from-emerald-400 hover:to-cyan-400
                        shadow-lg shadow-emerald-500/30
                        disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none
                        flex items-center justify-center gap-2 transition-all
                      "
                    >
                      {brandLoading && (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                        />
                      )}
                      {brandLoading ? 'Assessing Brand...' : '✦ Assess Brand'}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => { setBrandName(''); setBrandResult(null); }}
                      className="px-4 py-3 glass-btn rounded-2xl font-bold text-sm text-slate-600 dark:text-slate-300"
                    >
                      Reset
                    </motion.button>
                  </div>
                </div>
              )}
            </GlassCard>

            {/* Chat card */}
            <div ref={chatSectionRef} className="h-full">
              <GlassCard accent="indigo" className="h-full">
                <Chat />
              </GlassCard>
            </div>

            {/* ── Results ────────────────────────────────────────── */}
            <AnimatePresence>
              {activeTab === 'product' && result && (
                <motion.div
                  key="product-results"
                  initial={{ opacity: 0, y: 30, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="col-span-1 md:col-span-2"
                >
                  <GlassCard accent={resultAccent as any} className="p-8 flex flex-col gap-6">

                    {/* Header row */}
                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h2 className="text-2xl font-bold">Analysis Results</h2>
                          {result.detected_language && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 backdrop-blur-sm shadow-sm select-none">
                              {getLanguageDisplay(result.detected_language)}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">
                          {new Date(result.timestamp).toLocaleString()}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          onClick={() => generatePDF(result, 'chart-container')}
                          className="px-4 py-2 glass-btn rounded-full text-xs font-bold text-indigo-700 dark:text-indigo-300 transition-all hover:scale-105"
                        >
                          Download Report
                        </button>
                        <div className="relative">
                          <button
                            onClick={() => setIsShareMenuOpen(!isShareMenuOpen)}
                            className="px-4 py-2 glass-btn rounded-full text-xs font-bold text-sky-700 dark:text-sky-300 transition-all hover:scale-105 flex items-center gap-1"
                          >
                            <Share2 size={12} /> Share
                          </button>
                          {isShareMenuOpen && (
                            <div className="absolute top-full mt-2 right-0 glass-card bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-xl shadow-glass border border-white/30 p-2 flex flex-col gap-1 z-10 min-w-[150px]">
                              <a href={`https://wa.me/?text=${encodeURIComponent(`Check out this product's greenwashing risk score: ${result.risk_score}. ${window.location.href}`)}`} target="_blank" rel="noopener noreferrer" className="px-3 py-2 hover:bg-white/50 dark:hover:bg-slate-700/50 rounded-lg text-sm">WhatsApp</a>
                              <a href={`mailto:?subject=Greenwashing Risk Report&body=${encodeURIComponent(`Check out this product's greenwashing risk score: ${result.risk_score}. ${window.location.href}`)}`} className="px-3 py-2 hover:bg-white/50 dark:hover:bg-slate-700/50 rounded-lg text-sm">Email</a>
                              <button onClick={() => { navigator.clipboard.writeText(window.location.href); setIsShareMenuOpen(false); }} className="px-3 py-2 hover:bg-white/50 dark:hover:bg-slate-700/50 rounded-lg text-sm text-left">Copy Link</button>
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(result));
                            const a = document.createElement('a');
                            a.setAttribute('href', dataStr);
                            a.setAttribute('download', 'analysis_result.json');
                            document.body.appendChild(a); a.click(); a.remove();
                          }}
                          className="px-4 py-2 glass-btn rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 transition-all hover:scale-105"
                        >
                          Export JSON
                        </button>
                        <button
                          onClick={() => setIsModalOpen(true)}
                          className="p-2 glass-btn rounded-full text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-all hover:scale-105"
                        >
                          <Info size={14} />
                        </button>
                      </div>
                    </div>

                    {/* ── Score + Gauge + Claims layout ──────────── */}
                    <div className="flex flex-col lg:flex-row gap-8 items-start">

                      {/* Gauge */}
                      <div className="flex-shrink-0 flex flex-col items-center">
                        <RiskGauge score={result.risk_score} />
                        {/* Mini chart toggle */}
                        {history.length > 1 && (
                          <button
                            onClick={() => setIsChartVisible(!isChartVisible)}
                            className="mt-3 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors underline underline-offset-2"
                          >
                            {isChartVisible ? 'Hide history chart' : 'View history chart'}
                          </button>
                        )}
                      </div>

                      {/* Claims + Certifications */}
                      <div className="flex-1 space-y-6 min-w-0">
                        {/* Warning */}
                        {result.warning_message && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 rounded-2xl font-medium text-sm flex items-start gap-3
                              bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-300 backdrop-blur-sm"
                          >
                            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                            {result.warning_message}
                          </motion.div>
                        )}

                        {/* Claims */}
                        <div>
                          <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-xs tracking-widest mb-3">
                            Claims Found
                          </h3>
                          <motion.ul
                            variants={listContainer}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 gap-2"
                          >
                            {(result.claims_found || []).map((c, i) => (
                              <motion.li
                                key={i}
                                variants={listItem}
                                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                                className="
                                  p-3 rounded-xl text-sm
                                  bg-white/40 dark:bg-slate-800/40
                                  border border-white/30 dark:border-white/10
                                  backdrop-blur-sm
                                  hover:bg-white/60 dark:hover:bg-slate-700/50
                                  transition-colors
                                "
                              >
                                {c}
                              </motion.li>
                            ))}
                            {(result.claims_found || []).length === 0 && (
                              <li className="text-sm text-slate-400 italic">No specific claims detected.</li>
                            )}
                          </motion.ul>
                        </div>

                        {/* Certifications */}
                        <div>
                          <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-xs tracking-widest mb-3">
                            Certifications Verified
                          </h3>
                          <motion.ul
                            variants={listContainer}
                            initial="hidden"
                            animate="show"
                            className="grid grid-cols-1 gap-2"
                          >
                            {(result.certifications_found || []).map((c, i) => (
                              <motion.li
                                key={i}
                                variants={listItem}
                                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                                className="
                                  p-3 rounded-xl text-sm flex items-center gap-2
                                  bg-emerald-500/10 border border-emerald-500/20
                                  text-emerald-800 dark:text-emerald-300
                                  backdrop-blur-sm
                                  hover:bg-emerald-500/15
                                  transition-colors
                                "
                              >
                                <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />
                                {c}
                              </motion.li>
                            ))}
                            {(result.certifications_found || []).length === 0 && (
                              <li className="text-sm text-slate-400 italic">No certifications found.</li>
                            )}
                          </motion.ul>
                        </div>
                      </div>
                    </div>

                    {/* Paragraph-level explanation: "Explain Why" */}
                    {result.explanation && (
                      <div className="p-5 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/30 dark:border-white/10 backdrop-blur-sm shadow-inner">
                        <h3 className="font-bold text-slate-500 dark:text-slate-400 uppercase text-[11px] tracking-widest mb-2 flex items-center gap-1.5 select-none">
                          <ShieldAlert size={14} className="text-indigo-500" /> Why We Flagged This
                        </h3>
                        <p className="text-sm leading-relaxed text-slate-755 dark:text-slate-200 font-medium">
                          {result.explanation}
                        </p>
                      </div>
                    )}

                    {/* Suggested Alternatives */}
                    {result.alternatives && result.alternatives.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[11px] tracking-widest flex items-center gap-1.5 select-none">
                          <ShieldCheck size={14} className="text-emerald-500" /> Suggested Green Alternatives
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {result.alternatives.map((alt, idx) => (
                            <div
                              key={idx}
                              className="p-5 rounded-2xl bg-white/45 dark:bg-slate-800/45 border border-white/40 dark:border-white/10 hover:border-emerald-500/30 dark:hover:border-emerald-500/30 shadow-sm backdrop-blur-sm flex flex-col justify-between transition-all hover:scale-[1.01]"
                            >
                              <div className="space-y-2">
                                <div className="flex justify-between items-start gap-2">
                                  <h4 className="font-bold text-base text-slate-850 dark:text-slate-100">{alt.name}</h4>
                                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full select-none">
                                    {alt.brand}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-medium">
                                  {alt.reason}
                                </p>
                              </div>
                              {alt.certifications && alt.certifications.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-3.5 select-none">
                                  {alt.certifications.map((c, i) => (
                                    <span key={i} className="text-[9px] font-extrabold tracking-wide uppercase px-2 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/15">
                                      {c}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── History pie chart ─────────────────────── */}
                    <AnimatePresence>
                      {isChartVisible && history.length > 1 && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-6 border-t border-white/20 dark:border-white/10">
                            <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-xs tracking-widest mb-4">
                              Analysis History Breakdown
                            </h3>
                            <div className="h-64 w-full" id="chart-container">
                              <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                  <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} label>
                                    {chartData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                  </Pie>
                                  <Tooltip />
                                  <Legend />
                                </PieChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </GlassCard>
                </motion.div>
              )}

              {activeTab === 'brand' && brandResult && (
                <motion.div
                  key="brand-results"
                  initial={{ opacity: 0, y: 30, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="col-span-1 md:col-span-2"
                >
                  <GlassCard accent={brandResult.status === 'Trusted' ? 'emerald' : brandResult.status === 'Moderate' ? 'amber' : 'red'} className="p-8 flex flex-col gap-6">
                    {/* Brand header */}
                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                      <div>
                        <h2 className="text-2xl font-bold flex items-center gap-2">
                          Brand Assessment: <span className="bg-gradient-to-r from-emerald-500 to-cyan-500 bg-clip-text text-transparent">{brandResult.brand_name}</span>
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">
                          {new Date(brandResult.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => generatePDF(brandResult, '')}
                          className="px-4 py-2 glass-btn rounded-full text-xs font-bold text-indigo-700 dark:text-indigo-300 transition-all hover:scale-105"
                        >
                          Download Report
                        </button>
                      </div>
                    </div>

                    {/* Brand Details grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                      {/* Left: Brand Trust score meter */}
                      <div className="lg:col-span-1 flex flex-col items-center justify-center p-6 bg-white/30 dark:bg-slate-800/30 rounded-3xl border border-white/20 dark:border-white/10 backdrop-blur-sm">
                        <h3 className="font-bold text-slate-450 dark:text-slate-500 uppercase text-[10px] tracking-widest mb-3 select-none">
                          Credibility Rating
                        </h3>
                        <BrandScoreRing score={brandResult.trust_score} status={brandResult.status} />
                      </div>

                      {/* Right: Summary and Certifications */}
                      <div className="lg:col-span-2 space-y-5 flex flex-col justify-between">
                        <div className="p-5 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/30 dark:border-white/10 backdrop-blur-sm shadow-inner flex-grow">
                          <h3 className="font-bold text-slate-450 dark:text-slate-500 uppercase text-[10px] tracking-widest mb-2 select-none">
                            Sustainability Summary
                          </h3>
                          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
                            {brandResult.summary}
                          </p>
                        </div>

                        {brandResult.verified_certifications && brandResult.verified_certifications.length > 0 ? (
                          <div>
                            <h3 className="font-bold text-slate-450 dark:text-slate-500 uppercase text-[10px] tracking-widest mb-2.5 select-none">
                              Verified Ecological Certifications
                            </h3>
                            <div className="flex flex-wrap gap-2 select-none">
                              {brandResult.verified_certifications.map((c, i) => (
                                <span key={i} className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 shadow-sm flex items-center gap-1.5">
                                  <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div>
                            <h3 className="font-bold text-slate-450 dark:text-slate-500 uppercase text-[10px] tracking-widest mb-2.5 select-none">
                              Verified Ecological Certifications
                            </h3>
                            <span className="text-xs text-slate-400 italic">No recognized eco-certifications verified in local logs.</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Pros and Cons lists */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Pros card */}
                      <div className="p-6 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/[0.02] border border-emerald-500/20 dark:border-emerald-500/10 shadow-sm backdrop-blur-sm">
                        <h3 className="font-bold text-emerald-800 dark:text-emerald-300 uppercase text-xs tracking-widest mb-3.5 flex items-center gap-1.5 select-none">
                          <Check size={16} className="text-emerald-500 shrink-0" /> Positive Contributions
                        </h3>
                        <ul className="space-y-2.5">
                          {brandResult.pros.map((pro, i) => (
                            <li key={i} className="text-xs leading-relaxed text-slate-700 dark:text-slate-350 flex items-start gap-2">
                              <span className="text-emerald-500 mt-0.5">•</span>
                              <span className="font-medium">{pro}</span>
                            </li>
                          ))}
                          {brandResult.pros.length === 0 && (
                            <li className="text-xs text-slate-400 italic">No specific positive sustainability actions logged.</li>
                          )}
                        </ul>
                      </div>

                      {/* Cons card */}
                      <div className="p-6 rounded-2xl bg-red-500/5 dark:bg-red-500/[0.02] border border-red-500/20 dark:border-red-500/10 shadow-sm backdrop-blur-sm">
                        <h3 className="font-bold text-red-800 dark:text-red-300 uppercase text-xs tracking-widest mb-3.5 flex items-center gap-1.5 select-none">
                          <X size={14} className="text-red-500 shrink-0" /> Concerns & Criticisms
                        </h3>
                        <ul className="space-y-2.5">
                          {brandResult.cons.map((con, i) => (
                            <li key={i} className="text-xs leading-relaxed text-slate-700 dark:text-slate-350 flex items-start gap-2">
                              <span className="text-red-500 mt-0.5">•</span>
                              <span className="font-medium">{con}</span>
                            </li>
                          ))}
                          {brandResult.cons.length === 0 && (
                            <li className="text-xs text-slate-400 italic">No major sustainability controversies or red flags logged.</li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <footer className="mt-12 text-center text-slate-500 dark:text-slate-400 text-sm">
            &copy; 2026 TrueGreen AI. All Rights Reserved.
          </footer>
        </div>
      </motion.div>

      <ScoreModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      {isHistoryLogOpen && <HistoryLog history={history} onClose={() => setIsHistoryLogOpen(false)} />}
    </div>
  );
}
