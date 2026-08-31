/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useEffect, useRef, ChangeEvent } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { User, Info, Share2, Leaf, Mic, Clock, CheckCircle2, AlertTriangle, Check, X, ShieldAlert, ShieldCheck, Newspaper, Volume2, VolumeX } from 'lucide-react';
import html2canvas from 'html2canvas';
import { generatePDF } from './lib/pdf_generator';
import FloatingParticles from './components/FloatingParticles';
import ScoreModal from './components/ScoreModal';
import Chat from './components/Chat';
import HistoryLog from './components/HistoryLog';
import RiskGauge from './components/RiskGauge';
import Confetti from './components/Confetti';
import OnboardingTour, { TOUR_DONE_KEY } from './components/OnboardingTour';
import SectorDashboard from './components/SectorDashboard';
import NewsModal from './components/NewsModal';
import ProfileModal from './components/ProfileModal';
import GreenwashingQuiz from './components/GreenwashingQuiz';
import AuthModal from './components/AuthModal';
import CameraScannerModal from './components/CameraScannerModal';
import { FoodLobbyExpose } from './components/FoodLobbyExpose';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { getSessionUser, logoutUser, updateUserQuiz, type TrueGreenUser } from './lib/auth';
import { isSoundEnabled, setSoundEnabled, playAnalysisSuccess, playRiskAlert, playButtonClick } from './lib/sound_fx';


async function fetchWithRetry(url: string, options: RequestInit, retries = 1, delay = 500): Promise<Response> {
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

type SinAssessment = {
  score: number;
  explanation: string;
};

type GranularBreakdown = {
  sin_of_vagueness: SinAssessment;
  sin_of_no_proof: SinAssessment;
  sin_of_irrelevance: SinAssessment;
  sin_of_lesser_evils: SinAssessment;
};

type ClaimChecklistItem = {
  claim: string;
  proof_required: string[];
  proof_found: string[];
  is_verified: boolean;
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
  granular_breakdown?: GranularBreakdown;
  claims_verification_checklist?: ClaimChecklistItem[];
  product_name?: string;
  source_url?: string;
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
  const [runTour, setRunTour] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [isHistoryLogOpen, setIsHistoryLogOpen] = useState(false);
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const [newsBrand, setNewsBrand] = useState<string | undefined>(undefined);
  const [currentUser, setCurrentUser] = useState<TrueGreenUser | null>(() => getSessionUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [quizScore, setQuizScore] = useState(() => getSessionUser()?.quizScore ?? 0);
  const [quizBadge, setQuizBadge] = useState(() => getSessionUser()?.quizBadge ?? 'Eco Trainee 🌱');
  const [isChartVisible, setIsChartVisible] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);
  const [scannedDocument, setScannedDocument] = useState<{ name: string; type: string; size: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const inputSectionRef = useRef<HTMLDivElement>(null);
  const [isUploadMenuOpen, setIsUploadMenuOpen] = useState(false);
  const uploadMenuRef = useRef<HTMLDivElement>(null);
  const chatSectionRef = useRef<HTMLDivElement>(null);
  const brandResultRef = useRef<HTMLDivElement>(null);
  const [restrictedAreas, setRestrictedAreas] = useState<DOMRect[]>([]);

  // Brand Assessment states
  const [activeTab, setActiveTab] = useState<'product' | 'brand' | 'compare' | 'url' | 'leaderboard' | 'sector' | 'food_lobby'>('product');
  const [brandName, setBrandName] = useState('');
  const [brandResult, setBrandResult] = useState<BrandAssessment | null>(null);
  const [brandLoading, setBrandLoading] = useState(false);

  // Brand Comparison states
  const [brandNameA, setBrandNameA] = useState('');
  const [brandNameB, setBrandNameB] = useState('');
  const [comparisonResult, setComparisonResult] = useState<any>(null);
  const [compareLoading, setCompareLoading] = useState(false);

  // URL Scraper states
  const [urlInput, setUrlInput] = useState('');
  const [urlResult, setUrlResult] = useState<any>(null);
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState('');

  // Leaderboard states
  const [leaderboardData, setLeaderboardData] = useState<{
    champions: any[];
    hallOfShame: any[];
    mostAnalyzed: any[];
    totalScans: number;
    totalBrands: number;
  } | null>(null);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);

  const fetchLeaderboard = async () => {
    setLeaderboardLoading(true);
    try {
      const response = await fetch('/api/leaderboard');
      if (response.ok) {
        const data = await response.json();
        setLeaderboardData(data);
      }
    } catch (error) {
      console.error("Failed to fetch leaderboard", error);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'leaderboard') {
      fetchLeaderboard();
    }
  }, [activeTab]);

  // Image drag-drop states
  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Expanded claim checklists
  const [expandedChecklists, setExpandedChecklists] = useState<Record<number, boolean>>({});
  const toggleChecklist = (idx: number) => {
    setExpandedChecklists(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  // Share Card export Ref
  const shareCardRef = useRef<HTMLDivElement>(null);
  const downloadShareCard = async () => {
    const el = shareCardRef.current;
    if (!el) return;
    try {
      const canvas = await html2canvas(el, {
        scale: 2,
        backgroundColor: null,
        useCORS: true
      });
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      const targetName = result?.product_name || (result?.claims_found && result.claims_found[0]) || brandResult?.brand_name || 'truegreen';
      a.download = `${targetName.toLowerCase().replace(/\s+/g, '_')}_sustainability_badge.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      console.error("Failed to generate share card image:", err);
    }
  };

  const triggerBrandAssess = async (name: string) => {
    if (!name.trim()) return;
    setActiveTab('brand');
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

  const triggerComparison = async () => {
    if (!brandNameA.trim() || !brandNameB.trim()) return;
    setActiveTab('compare');
    setCompareLoading(true);
    setComparisonResult(null);
    try {
      const response = await fetchWithRetry('/api/compare-brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brandA: brandNameA, brandB: brandNameB }),
      });
      const res = await response.json();
      if (response.ok) setComparisonResult(res);
      else console.error(res.error);
    } catch (err) {
      console.error(err);
    } finally {
      setCompareLoading(false);
    }
  };

  const scrapeUrl = async () => {
    if (!urlInput.trim()) return;
    setActiveTab('url');
    setUrlLoading(true);
    setUrlResult(null);
    setUrlError('');
    try {
      const response = await fetchWithRetry('/api/scrape-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput }),
      });
      const res = await response.json();
      if (response.ok) {
        setUrlResult(res);
        if (res.description) setDescription(res.description);
      } else {
        setUrlError(res.error || 'Failed to analyze URL');
      }
    } catch (err) {
      setUrlError('Network error. Please try again.');
    } finally {
      setUrlLoading(false);
    }
  };

  const processMultimodalFile = async (file: File) => {
    setLoading(true);

    const isPdfOrDoc = file.type.includes('pdf') || file.name.endsWith('.pdf') || file.type.startsWith('text/');
    if (isPdfOrDoc) {
      setScannedDocument({ name: file.name, type: file.type || 'PDF Document', size: file.size });
      setScannedImage(null);
    } else {
      setScannedImage(URL.createObjectURL(file));
      setScannedDocument(null);
    }

    const formData = new FormData();
    if (!isPdfOrDoc && file.type.startsWith('image/')) {
      const { resizeImage } = await import('./utils/imageUtils');
      const resizedBlob = await resizeImage(file, 1024, 1024);
      formData.append('file', resizedBlob, file.name);
    } else {
      formData.append('file', file, file.name);
    }

    try {
      const response = await fetchWithRetry('/api/analyze-image', { method: 'POST', body: formData });
      const res = await response.json();
      if (response.ok) {
        setResult({ ...res, timestamp: Date.now() });
        setHistory(prev => [...prev, { ...res, timestamp: Date.now() }]);
        if (res.description) setDescription(res.description);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processMultimodalFile(file);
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

  // Audio & Confetti feedback on analysis result reveal
  useEffect(() => {
    if (result) {
      if (result.risk_score === 'High') {
        playRiskAlert();
      } else {
        playAnalysisSuccess();
      }
      if (result.risk_score === 'Low') {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3500);
      }
    }
  }, [result]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) playButtonClick();
  };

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
    await processMultimodalFile(file);
    // Reset input so same file can be re-uploaded
    event.target.value = '';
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
      <OnboardingTour run={runTour} onFinish={() => setRunTour(false)} />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="min-h-screen p-3 sm:p-6 md:p-12 font-sans text-slate-900 dark:text-slate-100"
      >
        <div className="max-w-7xl mx-auto">
          {/* ── Header ─────────────────────────────────────────── */}
          <motion.header
            id="tour-header"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 sm:mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          >
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight flex items-center gap-2 sm:gap-3">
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
            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar max-w-full shrink-0 flex-nowrap md:flex-wrap w-full md:w-auto text-nowrap">
              <button
                onClick={toggleSound}
                className="px-3.5 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105 flex items-center gap-1.5"
                title={soundOn ? 'Sound FX Enabled' : 'Sound FX Muted'}
              >
                {soundOn ? (
                  <>
                    <Volume2 size={15} className="text-emerald-500" />
                    <span className="hidden sm:inline">Sound On</span>
                  </>
                ) : (
                  <>
                    <VolumeX size={15} className="text-slate-400" />
                    <span className="hidden sm:inline">Muted</span>
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  playButtonClick();
                  setIsVoiceAssistantOpen(true);
                }}
                className="px-3.5 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105 flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 bg-emerald-500/10"
                title="Hands-Free Voice Assistant"
              >
                <Mic size={15} className="animate-pulse text-emerald-500" />
                <span>Ask TG</span>
              </button>
              <button
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}

                className="px-4 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105"
              >
                {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
              </button>
              <button
                id="tour-history-btn"
                className="px-4 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105 flex items-center gap-2"
                onClick={() => setIsHistoryLogOpen(true)}
              >
                <Clock size={14} /> History
              </button>
              <button
                onClick={() => {
                  localStorage.removeItem(TOUR_DONE_KEY);
                  setRunTour(prev => !prev);
                  setTimeout(() => setRunTour(false), 50);
                  setRunTour(true);
                }}
                className="px-4 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105 flex items-center gap-2 text-emerald-600 dark:text-emerald-400"
                title="Take a guided tour"
              >
                🗺️ Tour
              </button>
              <button
                id="tour-live-news-btn"
                onClick={() => { setNewsBrand(undefined); setIsNewsModalOpen(true); }}
                className="px-4 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105 flex items-center gap-2 text-cyan-600 dark:text-cyan-400"
                title="View real-time ESG news & controversies"
              >
                <Newspaper size={14} /> Live News
              </button>
              <button
                id="tour-profile-btn"
                onClick={() => {
                  setIsProfileModalOpen(true);
                }}
                className="px-4 py-2 glass-btn rounded-full text-xs font-bold shadow-sm transition-all hover:scale-105 flex items-center gap-2"
              >
                {currentUser ? (
                  <>
                    <span className="w-5 h-5 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 text-white text-[10px] font-black flex items-center justify-center">
                      {currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                    </span>
                    {currentUser.name.split(' ')[0]}
                  </>
                ) : (
                  <><User size={14} /> Profile</>
                )}
              </button>
            </div>
          </motion.header>

          {/* ── Main grid ──────────────────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Input card */}
            <GlassCard
              accent="indigo"
              className={`p-4 sm:p-6 md:p-8 flex flex-col h-full ${
                activeTab === 'food_lobby' || activeTab === 'sector' ? 'col-span-1 md:col-span-2' : ''
              }`}
              overflowVisible
            >
              {/* Tab Selector */}
              <div className="flex gap-1.5 mb-5 border-b border-white/20 dark:border-white/10 pb-3 select-none overflow-x-auto no-scrollbar max-w-full flex-nowrap md:flex-wrap shrink-0">
                {([
                  { id: 'product', label: '🍃 Product', tourId: 'tour-tab-product' },
                  { id: 'brand',   label: '🏢 Brand',   tourId: 'tour-tab-brand'   },
                  { id: 'compare', label: '⚖️ Compare', tourId: 'tour-tab-compare' },
                  { id: 'url',     label: '🔗 URL Scan', tourId: 'tour-tab-url'    },
                  { id: 'leaderboard', label: '🏆 Leaderboard', tourId: 'tour-tab-leaderboard' },
                  { id: 'sector',  label: '🌾 Food Sectors', tourId: 'tour-tab-sector' },
                  { id: 'food_lobby', label: '🏛️ Food Lobby Exposé', tourId: 'tour-tab-food-lobby' },
                ] as const).map(tab => (
                  <button
                    key={tab.id}
                    id={tab.tourId}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 sm:px-4 py-2 rounded-2xl text-[11px] sm:text-xs font-bold transition-all shrink-0 text-nowrap hover:scale-[1.02] active:scale-[0.98] ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-md shadow-emerald-500/15'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-white/30 dark:hover:bg-slate-800/30'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'product' ? (
                <div
                  ref={inputSectionRef}
                  className="flex flex-col flex-1"
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <h2 className="text-xl font-bold mb-4">Input Description</h2>
                  {/* Drag-drop overlay */}
                  <AnimatePresence>
                    {isDragging && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="absolute inset-4 z-10 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-500/10 backdrop-blur-sm flex flex-col items-center justify-center gap-3 pointer-events-none"
                      >
                        <span className="text-4xl">📸 📄</span>
                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">Drop image label, barcode, or PDF spec sheet</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Image preview */}
                  {scannedImage && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-3 flex items-center gap-3 p-2.5 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/30 dark:border-white/10"
                    >
                      <img src={scannedImage} alt="Scanned label" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Label / Barcode Image Uploaded</p>
                        <p className="text-[11px] text-slate-400 truncate">AI Multimodal Vision is parsing claims…</p>
                      </div>
                      <button onClick={() => setScannedImage(null)} className="p-1 rounded-full hover:bg-white/40 transition-colors text-slate-400 hover:text-slate-600">
                        <X size={14} />
                      </button>
                    </motion.div>
                  )}

                  {/* PDF / Document preview */}
                  {scannedDocument && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-3 flex items-center gap-3 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30"
                    >
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
                        📄
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{scannedDocument.name}</p>
                        <p className="text-[11px] text-slate-400">PDF Spec Sheet / Document • Gemini AI is auditing disclosures…</p>
                      </div>
                      <button onClick={() => setScannedDocument(null)} className="p-1 rounded-full hover:bg-white/40 transition-colors text-slate-400 hover:text-slate-600">
                        <X size={14} />
                      </button>
                    </motion.div>
                  )}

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
                    placeholder="Paste product description, or drag & drop a product label image or PDF spec sheet above... (supports English, Hindi, Spanish, French, etc.)"
                  />
                  <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
                    {/* Hidden file inputs */}
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*,.pdf,.txt,application/pdf,text/plain" className="hidden" />
                    <input type="file" ref={cameraInputRef} onChange={handleImageUpload} accept="image/*" capture="environment" className="hidden" />

                    {/* Upload split button with Gallery, PDF Document, and Live AR Camera options */}
                    <div className="relative col-span-1" ref={uploadMenuRef}>
                      <motion.button
                        id="tour-upload-btn"
                        whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        onClick={() => setIsUploadMenuOpen(prev => !prev)}
                        className="w-full sm:w-auto px-4 sm:px-5 py-2.5 glass-btn rounded-2xl font-bold text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm flex items-center justify-center gap-2"
                      >
                        📸 Scan / Upload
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
                            className="absolute left-0 bottom-full mb-2 z-50 min-w-[200px] glass-card bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-glass border border-white/30 dark:border-white/10 overflow-hidden"
                          >
                            <button
                              onClick={() => { setIsCameraScannerOpen(true); setIsUploadMenuOpen(false); }}
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 transition-colors"
                            >
                              <span className="text-lg">📷</span>
                              <span>Live AR Camera Scanner</span>
                            </button>
                            <div className="h-px bg-white/20 dark:bg-white/10 mx-3" />
                            <button
                              onClick={() => { fileInputRef.current?.click(); setIsUploadMenuOpen(false); }}
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60 transition-colors"
                            >
                              <span className="text-lg">🖼️</span>
                              <span>Image / Barcode File</span>
                            </button>
                            <div className="h-px bg-white/20 dark:bg-white/10 mx-3" />
                            <button
                              onClick={() => { fileInputRef.current?.click(); setIsUploadMenuOpen(false); }}
                              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-700/60 transition-colors"
                            >
                              <span className="text-lg">📄</span>
                              <span>PDF Spec Sheet / Document</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={toggleListening}
                      className={`col-span-1 sm:w-auto px-4 py-2.5 rounded-2xl font-bold transition-all text-xs sm:text-sm flex items-center justify-center gap-1.5 ${isListening
                          ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/40'
                          : 'glass-btn text-emerald-700 dark:text-emerald-300'
                        }`}
                    >
                      <Mic size={18} />
                      <span className="inline sm:hidden font-bold">Voice</span>
                    </motion.button>
                    <motion.button
                      id="tour-analyze-btn"
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      onClick={analyze}
                      disabled={loading}
                      className="
                        col-span-2 sm:flex-grow py-2.5 px-5 rounded-2xl font-bold text-xs sm:text-sm text-white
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
                      className="col-span-2 sm:w-auto px-4 py-2.5 glass-btn rounded-2xl font-bold text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex items-center justify-center"
                    >
                      Reset
                    </motion.button>
                  </div>
                </div>
              ) : activeTab === 'compare' ? (
                /* ── Compare Tab ─────────────────────────────────── */
                <div className="flex flex-col flex-1 gap-5">
                  <div>
                    <h2 className="text-xl font-bold mb-1">Side-by-Side Brand Comparison</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      Enter two brand names to get a head-to-head sustainability analysis.
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-emerald-500 select-none">A</span>
                      <input
                        type="text"
                        className="w-full pl-9 pr-4 py-3.5 rounded-2xl outline-none text-sm bg-white/50 dark:bg-slate-800/50 border border-white/40 dark:border-white/10 backdrop-blur-sm placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-400/60 transition-all"
                        value={brandNameA}
                        onChange={e => setBrandNameA(e.target.value)}
                        placeholder="First brand (e.g. Coca-Cola)"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-px bg-white/20 dark:bg-white/10" />
                      <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest select-none">vs</span>
                      <div className="flex-1 h-px bg-white/20 dark:bg-white/10" />
                    </div>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-extrabold text-cyan-500 select-none">B</span>
                      <input
                        type="text"
                        className="w-full pl-9 pr-4 py-3.5 rounded-2xl outline-none text-sm bg-white/50 dark:bg-slate-800/50 border border-white/40 dark:border-white/10 backdrop-blur-sm placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-400/60 transition-all"
                        value={brandNameB}
                        onChange={e => setBrandNameB(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && triggerComparison()}
                        placeholder="Second brand (e.g. Pepsi)"
                      />
                    </div>
                  </div>
                  {/* Quick presets */}
                  <div className="select-none">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">Quick Compare</span>
                    <div className="flex flex-wrap gap-2">
                      {[['Coca-Cola','Pepsi'],['Amul Dahi','Mother Dairy'],['Red Bull','Monster'],['Cadbury','Nestle']].map(([a,b]) => (
                        <button key={a+b}
                          onClick={() => { setBrandNameA(a); setBrandNameB(b); }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/40 dark:bg-slate-800/40 hover:bg-emerald-500/10 border border-white/40 dark:border-white/10 transition-all hover:scale-[1.03]"
                        >
                          {a} vs {b}
                        </button>
                      ))}
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={triggerComparison}
                    disabled={compareLoading || !brandNameA.trim() || !brandNameB.trim()}
                    className="mt-auto py-3 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 shadow-lg shadow-emerald-500/30 disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none flex items-center justify-center gap-2 transition-all"
                  >
                    {compareLoading && (
                      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    )}
                    {compareLoading ? 'Comparing...' : '⚖️ Compare Brands'}
                  </motion.button>
                </div>
              ) : activeTab === 'url' ? (
                /* ── URL Scraper Tab ─────────────────────────────── */
                <div className="flex flex-col flex-1 gap-5">
                  <div>
                    <h2 className="text-xl font-bold mb-1">URL Product Scanner</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      Paste a product URL (Amazon, brand site, retailer) and we'll auto-extract and analyze the sustainability claims.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="relative flex items-center">
                      <span className="absolute left-4 text-slate-400 text-base select-none">🔗</span>
                      <input
                        type="url"
                        className="w-full pl-10 pr-4 py-3.5 rounded-2xl outline-none text-sm bg-white/50 dark:bg-slate-800/50 border border-white/40 dark:border-white/10 backdrop-blur-sm placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-400/60 transition-all"
                        value={urlInput}
                        onChange={e => { setUrlInput(e.target.value); setUrlError(''); }}
                        onKeyDown={e => e.key === 'Enter' && scrapeUrl()}
                        placeholder="https://www.amazon.com/dp/..."
                      />
                    </div>
                    {urlError && (
                      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-red-500 font-medium flex items-center gap-1.5">
                        <span>⚠️</span> {urlError}
                      </motion.p>
                    )}
                  </div>
                  {/* Example URLs */}
                  <div className="select-none">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2">Try an Example</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: 'Oatly Oatmilk', url: 'https://www.oatly.com/en-us/stuff-we-make/oatmilk' },
                        { label: 'Beyond Burger', url: 'https://www.beyondmeat.com/en-US/products/the-beyond-burger' },
                      ].map(ex => (
                        <button key={ex.url}
                          onClick={() => { setUrlInput(ex.url); setUrlError(''); }}
                          className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/40 dark:bg-slate-800/40 hover:bg-emerald-500/10 border border-white/40 dark:border-white/10 transition-all hover:scale-[1.03]"
                        >
                          {ex.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-3 mt-auto">
                    <motion.button
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      onClick={scrapeUrl}
                      disabled={urlLoading || !urlInput.trim()}
                      className="flex-grow py-3 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 shadow-lg shadow-emerald-500/30 disabled:from-slate-300 disabled:to-slate-400 disabled:shadow-none flex items-center justify-center gap-2 transition-all"
                    >
                      {urlLoading && (
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      )}
                      {urlLoading ? 'Scanning URL...' : '🔍 Scan URL'}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                      onClick={() => { setUrlInput(''); setUrlResult(null); setUrlError(''); }}
                      className="px-4 py-3 glass-btn rounded-2xl font-bold text-sm text-slate-600 dark:text-slate-300"
                    >
                      Reset
                    </motion.button>
                  </div>
                </div>
              ) : activeTab === 'leaderboard' ? (
                <div className="flex flex-col flex-1 gap-5 justify-between">
                  <div>
                    <h2 className="text-xl font-bold mb-2">🏆 Community Pulse</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                      Every time someone assesses a brand, our database updates in real-time. View the rankings of verified sustainability champions vs. greenwashing warning flags.
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/20 dark:border-white/10 text-center">
                        <span className="text-xs text-slate-400 block mb-1">Total Scans</span>
                        <span className="text-2xl font-black text-emerald-500">{leaderboardData?.totalScans || 0}</span>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/20 dark:border-white/10 text-center">
                        <span className="text-xs text-slate-400 block mb-1">Brands Tracked</span>
                        <span className="text-2xl font-black text-cyan-500">{leaderboardData?.totalBrands || 0}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-semibold leading-relaxed">
                    💡 <strong>Pro Tip:</strong> Search for a brand in the <strong>Brand</strong> tab to increment its analysis counter and impact its ranking!
                  </div>
                </div>
              ) : activeTab === 'food_lobby' ? (
                <FoodLobbyExpose onAnalyzeBrand={(bName) => triggerBrandAssess(bName)} />
              ) : activeTab === 'sector' ? (
                <SectorDashboard />
              ) : activeTab === 'brand' ? (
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
                      placeholder="e.g. Amul Dahi, Red Bull, Cadbury, Diet Coke..."
                    />

                    {/* Quick-select chips */}
                    <div className="mb-6 select-none">
                      <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-2.5">Popular Brands</span>
                      <div className="flex flex-wrap gap-2">
                        {["Amul Dahi", "Red Bull", "Diet Coke", "Cadbury", "Baskin Robbins"].map((b) => (
                          <button
                            key={b}
                            onClick={() => {
                              setBrandName(b);
                              triggerBrandAssess(b);
                            }}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all hover:scale-[1.03] ${
                              brandName.toLowerCase() === b.toLowerCase() && brandResult
                                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 shadow-sm'
                                : 'bg-white/40 dark:bg-slate-800/40 hover:bg-emerald-500/10 dark:hover:bg-emerald-500/10 hover:text-emerald-600 border border-white/40 dark:border-white/10'
                            }`}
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
              ) : null}
            </GlassCard>

            {/* Right panel: Chat or Leaderboard (hidden for full-width food_lobby and sector views) */}
            {activeTab !== 'food_lobby' && activeTab !== 'sector' && (
              <div ref={chatSectionRef} className="h-full">
                {activeTab === 'leaderboard' ? (
                  <GlassCard accent="emerald" className="p-8 flex flex-col h-full overflow-y-auto max-h-[600px]">
                    {leaderboardLoading ? (
                      <div className="flex flex-col items-center justify-center flex-1 py-12">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mb-3"
                        />
                        <p className="text-sm text-slate-500 font-bold">Fetching leaderboard...</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Champions */}
                        <div>
                          <h3 className="text-sm font-extrabold uppercase tracking-widest text-emerald-500 mb-3 flex items-center gap-1.5 select-none">
                            🏆 Champions Board (Trusted)
                          </h3>
                          <div className="space-y-2">
                            {(leaderboardData?.champions || []).map((b, idx) => (
                              <div key={b.brand_name} className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 hover:border-emerald-500/20 transition-all">
                                <div className="flex items-center gap-3">
                                  <span className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-500 font-black text-xs flex items-center justify-center">
                                    {idx + 1}
                                  </span>
                                  <div>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{b.brand_name}</span>
                                    <span className="text-[10px] text-slate-400 block">{b.analysis_count} community scans</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-black text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full">{b.trust_score}/100</span>
                                  <button
                                    onClick={() => { setBrandName(b.brand_name); setActiveTab('brand'); triggerBrandAssess(b.brand_name); }}
                                    className="p-1 text-xs text-slate-400 hover:text-slate-655 dark:hover:text-slate-200 transition-colors"
                                    title="Check Brand Details"
                                  >
                                    🔍
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Hall of Shame */}
                        <div>
                          <h3 className="text-sm font-extrabold uppercase tracking-widest text-red-500 mb-3 flex items-center gap-1.5 select-none">
                            😈 Hall of Shame (Warnings)
                          </h3>
                          <div className="space-y-2">
                            {(leaderboardData?.hallOfShame || []).map((b, idx) => (
                              <div key={b.brand_name} className="flex items-center justify-between p-3.5 rounded-2xl bg-red-500/5 border border-red-500/10 hover:border-red-500/20 transition-all">
                                <div className="flex items-center gap-3">
                                  <span className="w-6 h-6 rounded-full bg-red-500/10 text-red-500 font-black text-xs flex items-center justify-center">
                                    {idx + 1}
                                  </span>
                                  <div>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{b.brand_name}</span>
                                    <span className="text-[10px] text-slate-400 block">{b.analysis_count} community scans</span>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-black text-red-500 bg-red-500/10 px-2.5 py-1 rounded-full">{b.trust_score}/100</span>
                                  <button
                                    onClick={() => { setBrandName(b.brand_name); setActiveTab('brand'); triggerBrandAssess(b.brand_name); }}
                                    className="p-1 text-xs text-slate-400 hover:text-slate-655 dark:hover:text-slate-200 transition-colors"
                                    title="Check Brand Details"
                                  >
                                    🔍
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Most Analyzed */}
                        <div>
                          <h3 className="text-sm font-extrabold uppercase tracking-widest text-indigo-500 mb-3 flex items-center gap-1.5 select-none">
                            📊 Most Analyzed Brands
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {(leaderboardData?.mostAnalyzed || []).map((b) => (
                              <div key={b.brand_name} className="p-3 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/20 dark:border-white/10 flex items-center justify-between hover:scale-[1.01] transition-transform">
                                <div className="min-w-0 flex-1 pr-2">
                                  <span className="font-bold text-xs text-slate-800 dark:text-slate-200 block truncate">{b.brand_name}</span>
                                  <span className="text-[9px] font-medium text-slate-400 block">{b.analysis_count} scans</span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                    b.status === 'Trusted' ? 'bg-emerald-500/10 text-emerald-500' :
                                    b.status === 'Moderate' ? 'bg-amber-500/10 text-amber-500' :
                                    'bg-red-500/10 text-red-500'
                                  }`}>
                                    {b.trust_score}
                                  </span>
                                  <button
                                    onClick={() => { setBrandName(b.brand_name); setActiveTab('brand'); triggerBrandAssess(b.brand_name); }}
                                    className="p-1 text-xs text-slate-400 hover:text-slate-655 dark:hover:text-slate-200 transition-colors"
                                  >
                                    🔍
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </GlassCard>
                ) : activeTab === 'brand' && (brandResult || brandLoading) ? (
                  <GlassCard accent={brandResult ? (brandResult.status === 'Trusted' ? 'emerald' : brandResult.status === 'Moderate' ? 'amber' : 'red') : 'indigo'} className="p-6 md:p-8 flex flex-col h-full overflow-y-auto max-h-[600px]">
                    {brandLoading ? (
                      <div className="flex flex-col items-center justify-center flex-1 py-16">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full mb-4"
                        />
                        <p className="text-base font-bold text-slate-700 dark:text-slate-200">Assessing Brand Trustworthiness...</p>
                        <p className="text-xs text-slate-400 mt-1">Analyzing ESG reports, certifications & history...</p>
                      </div>
                    ) : brandResult ? (
                      <div className="space-y-5">
                        {/* Brand Header */}
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-500 block mb-1">Brand Assessment</span>
                            <h2 className="text-2xl font-black tracking-tight">{brandResult.brand_name}</h2>
                          </div>
                          <button
                            onClick={() => generatePDF(brandResult, '')}
                            className="px-3.5 py-1.5 glass-btn rounded-full text-xs font-bold text-indigo-700 dark:text-indigo-300 transition-all hover:scale-105 shrink-0"
                          >
                            📄 Report
                          </button>
                        </div>

                        {/* Trust Score Ring */}
                        <div className="flex flex-col items-center p-4 rounded-2xl bg-white/30 dark:bg-slate-800/30 border border-white/20 dark:border-white/10">
                          <BrandScoreRing score={brandResult.trust_score} status={brandResult.status} />
                        </div>

                        {/* Summary */}
                        <div className="p-4 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/30 dark:border-white/10">
                          <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-widest mb-1.5 select-none">
                            Sustainability Summary
                          </h3>
                          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 font-medium">
                            {brandResult.summary}
                          </p>
                        </div>

                        {/* Certifications */}
                        <div>
                          <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[10px] tracking-widest mb-2 select-none">
                            Verified Certifications
                          </h3>
                          {brandResult.verified_certifications && brandResult.verified_certifications.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5 select-none">
                              {brandResult.verified_certifications.map((c, i) => (
                                <span key={i} className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 shadow-sm flex items-center gap-1">
                                  <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                                  {c}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic">No eco-certifications logged.</span>
                          )}
                        </div>

                        {/* Pros & Cons */}
                        <div className="grid grid-cols-1 gap-3">
                          <div className="p-4 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/[0.02] border border-emerald-500/20 dark:border-emerald-500/10">
                            <h4 className="font-bold text-emerald-800 dark:text-emerald-300 uppercase text-[10px] tracking-widest mb-2 flex items-center gap-1 select-none">
                              <Check size={14} className="text-emerald-500 shrink-0" /> Positive Contributions
                            </h4>
                            <ul className="space-y-1.5">
                              {brandResult.pros.map((pro, i) => (
                                <li key={i} className="text-xs leading-relaxed text-slate-700 dark:text-slate-350 flex items-start gap-1.5">
                                  <span className="text-emerald-500 mt-0.5">•</span>
                                  <span>{pro}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="p-4 rounded-2xl bg-red-500/5 dark:bg-red-500/[0.02] border border-red-500/20 dark:border-red-500/10">
                            <h4 className="font-bold text-red-800 dark:text-red-300 uppercase text-[10px] tracking-widest mb-2 flex items-center gap-1 select-none">
                              <X size={12} className="text-red-500 shrink-0" /> Concerns & Criticisms
                            </h4>
                            <ul className="space-y-1.5">
                              {brandResult.cons.map((con, i) => (
                                <li key={i} className="text-xs leading-relaxed text-slate-700 dark:text-slate-350 flex items-start gap-1.5">
                                  <span className="text-red-500 mt-0.5">•</span>
                                  <span>{con}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </GlassCard>
                ) : (
                  <GlassCard accent="indigo" className="h-full">
                    <Chat />
                  </GlassCard>
                )}
              </div>
            )}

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
                  <GlassCard accent={resultAccent as any} className="p-4 sm:p-6 md:p-8 flex flex-col gap-6">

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
                          onClick={downloadShareCard}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-full text-xs font-bold transition-all hover:scale-105 shadow-md shadow-emerald-500/10"
                        >
                          🎴 Download Share Card
                        </button>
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

                    {/* Granular Sins Dashboard */}
                    {result.granular_breakdown && (
                      <div className="p-5 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/30 dark:border-white/10 backdrop-blur-sm">
                        <h3 className="font-bold text-slate-500 dark:text-slate-400 uppercase text-[11px] tracking-widest mb-4 flex items-center gap-1.5 select-none">
                          <ShieldAlert size={14} className="text-amber-500" /> Greenwashing Sins Assessment
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          {[
                            { key: 'sin_of_vagueness', label: 'Sin of Vagueness', color: 'from-amber-400 to-amber-600 shadow-amber-500/20' },
                            { key: 'sin_of_no_proof', label: 'Sin of No Proof', color: 'from-red-400 to-red-600 shadow-red-500/20' },
                            { key: 'sin_of_irrelevance', label: 'Sin of Irrelevance', color: 'from-blue-400 to-blue-600 shadow-blue-500/20' },
                            { key: 'sin_of_lesser_evils', label: 'Sin of Lesser Evils', color: 'from-purple-400 to-purple-600 shadow-purple-500/20' }
                          ].map(sin => {
                            const data = result.granular_breakdown[sin.key as keyof typeof result.granular_breakdown];
                            const score = data ? data.score : 0;
                            const explanation = data ? data.explanation : '';
                            return (
                              <div key={sin.key} className="p-4 rounded-xl bg-white/35 dark:bg-slate-900/35 border border-white/15 dark:border-white/5 flex flex-col justify-between hover:scale-[1.02] transition-transform select-none">
                                <div>
                                  <div className="flex justify-between items-center mb-1">
                                    <span className="text-[11px] font-extrabold text-slate-650 dark:text-slate-350">{sin.label}</span>
                                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">{score}%</span>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mb-2.5">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${score}%` }}
                                      transition={{ duration: 1, delay: 0.1 }}
                                      className={`h-full bg-gradient-to-r ${sin.color} rounded-full`}
                                    />
                                  </div>
                                </div>
                                <p className="text-[10px] text-slate-505 dark:text-slate-400 leading-relaxed font-medium">
                                  {explanation}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Interactive Checklist */}
                    {result.claims_verification_checklist && result.claims_verification_checklist.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-bold text-slate-450 dark:text-slate-500 uppercase text-[11px] tracking-widest flex items-center gap-1.5 select-none">
                          <ShieldCheck size={14} className="text-emerald-500" /> Interactive Claim Verification
                        </h3>
                        <div className="grid grid-cols-1 gap-2.5">
                          {result.claims_verification_checklist.map((item, idx) => {
                            const isExpanded = !!expandedChecklists[idx];
                            return (
                              <div key={idx} className="rounded-2xl border border-white/30 dark:border-white/10 bg-white/30 dark:bg-slate-800/30 overflow-hidden backdrop-blur-sm shadow-sm transition-all">
                                <button
                                  onClick={() => toggleChecklist(idx)}
                                  className="w-full px-4.5 py-3.5 flex justify-between items-center hover:bg-white/20 dark:hover:bg-slate-700/20 transition-colors text-left"
                                >
                                  <div className="flex items-center gap-2.5">
                                    {item.is_verified ? (
                                      <CheckCircle2 size={16} className="text-emerald-500" />
                                    ) : (
                                      <AlertTriangle size={16} className="text-amber-500 animate-pulse" />
                                    )}
                                    <span className="text-xs font-black capitalize text-slate-750 dark:text-slate-200 tracking-wide">{item.claim}</span>
                                  </div>
                                  <div className="flex items-center gap-2 select-none">
                                    <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                      item.is_verified ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                                    }`}>
                                      {item.is_verified ? 'Verified ✓' : 'Proof Needed ✗'}
                                    </span>
                                    <span className="text-slate-400 font-extrabold text-xs">{isExpanded ? '▴' : '▾'}</span>
                                  </div>
                                </button>
                                
                                <AnimatePresence>
                                  {isExpanded && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: 'auto', opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.2 }}
                                      className="px-4.5 pb-4 pt-2.5 border-t border-white/10 bg-white/10 dark:bg-slate-900/10 space-y-3.5 text-xs"
                                    >
                                      <div>
                                        <span className="font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-[9px] block mb-1">Required Proof:</span>
                                        <ul className="list-disc list-inside space-y-1 text-slate-605 dark:text-slate-350 font-medium">
                                          {item.proof_required.map((pr, i) => (
                                            <li key={i}>{pr}</li>
                                          ))}
                                        </ul>
                                      </div>
                                      <div>
                                        <span className="font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-[9px] block mb-1">Proof Found:</span>
                                        {item.proof_found.length > 0 ? (
                                          <ul className="list-disc list-inside space-y-1 text-emerald-600 dark:text-emerald-400 font-bold">
                                            {item.proof_found.map((pf, i) => (
                                              <li key={i}>{pf}</li>
                                            ))}
                                          </ul>
                                        ) : (
                                          <p className="text-red-500 font-bold italic">No verifiable evidence detected in description.</p>
                                        )}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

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
                  ref={brandResultRef}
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
                        <button
                          onClick={() => { setNewsBrand(brandResult.brand_name); setIsNewsModalOpen(true); }}
                          className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-all"
                        >
                          <Newspaper size={13} /> View Live Eco News for {brandResult.brand_name} →
                        </button>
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

              {/* ── Brand Comparison Results ──────────────────────── */}
              {activeTab === 'compare' && comparisonResult && (
                <motion.div
                  key="compare-results"
                  initial={{ opacity: 0, y: 30, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="col-span-1 md:col-span-2"
                >
                  <GlassCard accent="indigo" className="p-8 flex flex-col gap-6">
                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-2">
                      <h2 className="text-2xl font-bold">Brand Comparison</h2>
                      <span className="text-xs text-slate-400 font-medium">{new Date().toLocaleString()}</span>
                    </div>

                    {comparisonResult.verdict && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-2xl flex items-start gap-3 text-sm font-medium ${
                          comparisonResult.winner === 'A'
                            ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                            : comparisonResult.winner === 'B'
                              ? 'bg-cyan-500/10 border border-cyan-500/20 text-cyan-800 dark:text-cyan-300'
                              : 'bg-indigo-500/10 border border-indigo-500/20 text-indigo-800 dark:text-indigo-300'
                        }`}
                      >
                        <span className="text-xl shrink-0">{comparisonResult.winner === 'tie' ? '🤝' : '🏆'}</span>
                        <span>{comparisonResult.verdict}</span>
                      </motion.div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {(['brandA', 'brandB'] as const).map((key, idx) => {
                        const b = comparisonResult[key];
                        if (!b) return null;
                        return (
                          <div key={key} className={`p-6 rounded-3xl border backdrop-blur-sm flex flex-col gap-4 ${
                            idx === 0
                              ? 'bg-emerald-500/5 border-emerald-500/20'
                              : 'bg-cyan-500/5 border-cyan-500/20'
                          }`}>
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                                  idx === 0 ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                                }`}>{idx === 0 ? 'Brand A' : 'Brand B'}</span>
                                <h3 className="text-lg font-bold mt-2">{b.brand_name}</h3>
                                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-1">{b.summary}</p>
                              </div>
                              <BrandScoreRing score={b.trust_score} status={b.status} />
                            </div>
                            {b.verified_certifications?.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {b.verified_certifications.map((c: string, i: number) => (
                                  <span key={i} className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20 flex items-center gap-1">
                                    <CheckCircle2 size={10} /> {c}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 mb-1.5 flex items-center gap-1"><Check size={12} /> Pros</h4>
                                <ul className="space-y-1">
                                  {b.pros?.map((p: string, i: number) => <li key={i} className="text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1"><span className="text-emerald-500 mt-0.5 shrink-0">•</span>{p}</li>)}
                                </ul>
                              </div>
                              <div>
                                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-red-600 dark:text-red-400 mb-1.5 flex items-center gap-1"><X size={12} /> Cons</h4>
                                <ul className="space-y-1">
                                  {b.cons?.map((c: string, i: number) => <li key={i} className="text-[11px] text-slate-600 dark:text-slate-300 flex items-start gap-1"><span className="text-red-500 mt-0.5 shrink-0">•</span>{c}</li>)}
                                </ul>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </GlassCard>
                </motion.div>
              )}

              {/* ── URL Scraper Results ───────────────────────────── */}
              {activeTab === 'url' && urlResult && (
                <motion.div
                  key="url-results"
                  initial={{ opacity: 0, y: 30, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="col-span-1 md:col-span-2"
                >
                  <GlassCard
                    accent={urlResult.risk_score === 'Low' ? 'emerald' : urlResult.risk_score === 'Medium' ? 'amber' : 'red'}
                    className="p-8 flex flex-col gap-6"
                  >
                    <div className="flex flex-col md:flex-row justify-between md:items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-2xl font-bold">URL Scan Results</h2>
                          {urlResult.product_name && (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                              {urlResult.product_name}
                            </span>
                          )}
                        </div>
                        <a href={urlResult.source_url} target="_blank" rel="noopener noreferrer"
                          className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline truncate block max-w-xs"
                        >
                          🔗 {urlResult.source_url}
                        </a>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setDescription(urlResult.description || ''); setActiveTab('product'); }}
                          className="px-4 py-2 glass-btn rounded-full text-xs font-bold text-emerald-700 dark:text-emerald-300 transition-all hover:scale-105"
                        >
                          Analyze in Detail
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8 items-start">
                      <div className="flex-shrink-0">
                        <RiskGauge score={urlResult.risk_score} />
                      </div>
                      <div className="flex-1 space-y-5 min-w-0">
                        {urlResult.warning_message && (
                          <div className="p-4 rounded-2xl font-medium text-sm flex items-start gap-3 bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-300 backdrop-blur-sm">
                            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                            {urlResult.warning_message}
                          </div>
                        )}
                        <div>
                          <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-xs tracking-widest mb-3">Claims Found</h3>
                          <ul className="grid grid-cols-1 gap-2">
                            {(urlResult.claims_found || []).map((c: string, i: number) => (
                              <li key={i} className="p-3 rounded-xl text-sm bg-white/40 dark:bg-slate-800/40 border border-white/30 dark:border-white/10 backdrop-blur-sm">{c}</li>
                            ))}
                            {(urlResult.claims_found || []).length === 0 && <li className="text-sm text-slate-400 italic">No specific claims detected.</li>}
                          </ul>
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-xs tracking-widest mb-3">Certifications Verified</h3>
                          <ul className="grid grid-cols-1 gap-2">
                            {(urlResult.certifications_found || []).map((c: string, i: number) => (
                              <li key={i} className="p-3 rounded-xl text-sm flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 backdrop-blur-sm">
                                <CheckCircle2 size={14} className="shrink-0 text-emerald-500" />{c}
                              </li>
                            ))}
                            {(urlResult.certifications_found || []).length === 0 && <li className="text-sm text-slate-400 italic">No certifications found.</li>}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {urlResult.explanation && (
                      <div className="p-5 rounded-2xl bg-white/40 dark:bg-slate-800/40 border border-white/30 dark:border-white/10 backdrop-blur-sm shadow-inner">
                        <h3 className="font-bold text-slate-500 dark:text-slate-400 uppercase text-[11px] tracking-widest mb-2 flex items-center gap-1.5 select-none">
                          <ShieldAlert size={14} className="text-indigo-500" /> Why We Flagged This
                        </h3>
                        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 font-medium">{urlResult.explanation}</p>
                      </div>
                    )}

                    {urlResult.alternatives && urlResult.alternatives.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-bold text-slate-400 dark:text-slate-500 uppercase text-[11px] tracking-widest flex items-center gap-1.5 select-none">
                          <ShieldCheck size={14} className="text-emerald-500" /> Suggested Green Alternatives
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {urlResult.alternatives.map((alt: any, idx: number) => (
                            <div key={idx} className="p-5 rounded-2xl bg-white/45 dark:bg-slate-800/45 border border-white/40 dark:border-white/10 hover:border-emerald-500/30 shadow-sm backdrop-blur-sm flex flex-col justify-between transition-all hover:scale-[1.01]">
                              <div className="space-y-2">
                                <div className="flex justify-between items-start gap-2">
                                  <h4 className="font-bold text-base">{alt.name}</h4>
                                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full select-none">{alt.brand}</span>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-medium">{alt.reason}</p>
                              </div>
                              {alt.certifications?.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-3.5 select-none">
                                  {alt.certifications.map((c: string, i: number) => (
                                    <span key={i} className="text-[9px] font-extrabold tracking-wide uppercase px-2 py-0.5 rounded bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/15">{c}</span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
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
      <NewsModal isOpen={isNewsModalOpen} onClose={() => setIsNewsModalOpen(false)} initialBrand={newsBrand} />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthenticated={(user) => {
          setCurrentUser(user);
          setQuizScore(user.quizScore || 0);
          setQuizBadge(user.quizBadge || 'Eco Trainee 🌱');
          setIsAuthModalOpen(false);
          setIsProfileModalOpen(true);
        }}
      />
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onStartQuiz={() => setIsQuizOpen(true)}
        onLogout={() => {
          logoutUser();
          setCurrentUser(null);
        }}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        user={currentUser}
        quizScore={quizScore}
        unlockedBadge={quizBadge}
        historyCount={history.length}
      />
      <GreenwashingQuiz
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onQuizComplete={(score, badge) => {
          setQuizScore(score);
          setQuizBadge(badge);
        }}
      />
      <CameraScannerModal
        isOpen={isCameraScannerOpen}
        onClose={() => setIsCameraScannerOpen(false)}
        onCapture={(file) => processMultimodalFile(file)}
      />
      <VoiceAssistantModal
        isOpen={isVoiceAssistantOpen}
        onClose={() => setIsVoiceAssistantOpen(false)}
        onAnalyzeBrand={(brand) => {
          setIsVoiceAssistantOpen(false);
          triggerBrandAssess(brand);
        }}
      />
    </div>
  );

}
