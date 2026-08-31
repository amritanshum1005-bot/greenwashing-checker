import React, { useState } from 'react';
import { TrueGreenUser, updateUserQuiz } from '../lib/auth';
import { playBadgeUnlock } from '../lib/sound_fx';
import { motion, AnimatePresence } from 'motion/react';
import { X, Trophy, CheckCircle2, AlertTriangle, HelpCircle, RotateCcw, Share2, Award, Sparkles, ArrowRight } from 'lucide-react';
import Confetti from './Confetti';
export interface QuizQuestion {
  id: number;
  productName: string;
  category: string;
  claim: string;
  isGreenwashing: boolean;
  explanation: string;
  badgeTag: string;
}
const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    productName: 'EcoPure Mineral Water',
    category: 'Beverages',
    claim: '100% Eco-Friendly & Chemical Free Water',
    isGreenwashing: true,
    explanation: 'Greenwashing! "100% Eco-Friendly" is a vague, unregulated claim, and pure water is naturally chemical-free (H₂O). The single-use plastic bottle remains non-biodegradable.',
    badgeTag: 'Vague Claims Detective',
  },
  {
    id: 2,
    productName: 'Patagonia Organic Cotton Jacket',
    category: 'Apparel',
    claim: 'Made with 100% GOTS Certified Organic Cotton & Fair Trade Sewn',
    isGreenwashing: false,
    explanation: 'Genuine Green Action! Global Organic Textile Standard (GOTS) and Fair Trade Certified are independent 3rd-party verified certifications with transparent audits.',
    badgeTag: 'Certification Expert',
  },
  {
    id: 3,
    productName: 'BioFresh Household Cleaner',
    category: 'Home Care',
    claim: 'CFC-Free Formula! Contains All-Natural Plant Extracts',
    isGreenwashing: true,
    explanation: 'Greenwashing! CFCs have been globally banned by the Montreal Protocol since 1996. Claiming "CFC-Free" advertises compliance with basic law as a unique eco-feature.',
    badgeTag: 'Irrelevant Claim Spotter',
  },
  {
    id: 4,
    productName: 'GreenLeaf Paper Towels',
    category: 'Paper Goods',
    claim: 'Made from 80% Post-Consumer Recycled Paper & Unbleached Fiber',
    isGreenwashing: false,
    explanation: 'Genuine Green Action! Specifying exact percentages of post-consumer recycled (PCR) fiber and unbleached paper directly addresses deforestation and chlorine waste.',
    badgeTag: 'Recycled Fiber Analyst',
  },
  {
    id: 5,
    productName: 'AeroFly Domestic Airline',
    category: 'Travel',
    claim: 'Fly Carbon-Neutral with Our 100% Forest Tree Planting Offsets',
    isGreenwashing: true,
    explanation: 'Greenwashing! Carbon offsets for jet fuel rarely compensate for immediate radiative forcing emissions, and tree planting initiatives often take decades to absorb carbon.',
    badgeTag: 'Carbon Offset Auditor',
  },
];

interface GreenwashingQuizProps {
  isOpen: boolean;
  onClose: () => void;
  onQuizComplete?: (score: number, badge: string) => void;
}
export default function GreenwashingQuiz({ isOpen, onClose, onQuizComplete }: GreenwashingQuizProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentQ = QUIZ_QUESTIONS[currentIdx];

  const handleAnswer = (userSaysGreenwashing: boolean) => {
    if (showExplanation) return;
    setSelectedAnswer(userSaysGreenwashing);
    setShowExplanation(true);

    const isCorrect = userSaysGreenwashing === currentQ.isGreenwashing;
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };
  const handleNext = () => {
    setSelectedAnswer(null);
    setShowExplanation(false);

    if (currentIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setIsCompleted(true);
      const finalScore = score + (selectedAnswer === currentQ.isGreenwashing ? 1 : 0);
      const badge = finalScore >= 5 ? 'Greenwashing Master 🏆' : finalScore >= 3 ? 'Eco Detective 🕵️‍♂️' : 'Eco Trainee 🌱';
      setShowConfetti(true);
      playBadgeUnlock();
      if (onQuizComplete) onQuizComplete(finalScore, badge);
    }
  };
  const resetQuiz = () => {
    setCurrentIdx(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowExplanation(false);
    setIsCompleted(false);
    setShowConfetti(false);
  };
  const getBadgeTitle = (finalScore: number) => {
    if (finalScore >= 5) return 'Greenwashing Master 🏆';
    if (finalScore >= 3) return 'Eco Detective 🕵️‍♂️';
    return 'Eco Trainee 🌱';
  };
  const copyShareScore = () => {
    const text = `🎮 I scored ${score}/${QUIZ_QUESTIONS.length} on TrueGreen AI's "Can You Spot Greenwashing?" quiz and earned the "${getBadgeTitle(score)}" badge! Test your eco-awareness at http://localhost:3000`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <AnimatePresence>
      {showConfetti && <Confetti />}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/65 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="
            relative w-full max-w-xl overflow-hidden flex flex-col
            rounded-3xl border border-white/20 dark:border-white/10
            bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl
            shadow-2xl shadow-emerald-500/10
          "
        >
          {/* Header */}
          <div className="p-6 pb-4 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500">
                <Trophy size={22} />
              </div>
              <div>
                <h2 className="text-xl font-black tracking-tight">Can You Spot Greenwashing?</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Test your eco-awareness &amp; earn verification badges
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              <X size={20} />
            </button>
          </div>

          {!isCompleted ? (
            <div className="p-6 space-y-6">
              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-extrabold text-slate-500">
                  <span>Question {currentIdx + 1} of {QUIZ_QUESTIONS.length}</span>
                  <span className="text-emerald-500 font-black">Score: {score}</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentIdx + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              {/* Question Card */}
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-5 rounded-2xl bg-white/60 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3 shadow-sm"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {currentQ.category}
                  </span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {currentQ.productName}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/50 dark:border-slate-800/50">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wide mb-1">Marketing Claim on Packaging:</p>
                  <p className="text-base font-extrabold text-slate-800 dark:text-slate-100 italic">
                    "{currentQ.claim}"
                  </p>
                </div>

                <p className="text-xs font-bold text-center text-slate-500 pt-1">
                  Is this Genuine Green Action or Deceptive Greenwashing?
                </p>
              </motion.div>

              {/* Answer Buttons */}
              {!showExplanation ? (
                <div className="grid grid-cols-2 gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(true)}
                    className="
                      p-4 rounded-2xl font-bold text-sm text-red-600 dark:text-red-400
                      bg-red-500/10 border border-red-500/20 hover:bg-red-500/20
                      flex flex-col items-center gap-1 transition-all shadow-sm
                    "
                  >
                    <AlertTriangle size={22} />
                    <span>🚨 Greenwashing</span>
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => handleAnswer(false)}
                    className="
                      p-4 rounded-2xl font-bold text-sm text-emerald-600 dark:text-emerald-400
                      bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20
                      flex flex-col items-center gap-1 transition-all shadow-sm
                    "
                  >
                    <CheckCircle2 size={22} />
                    <span>🌱 Genuine Eco</span>
                  </motion.button>
                </div>
              ) : (
                /* Explanation Feedback */
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className={`p-4 rounded-2xl border ${
                    selectedAnswer === currentQ.isGreenwashing
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                      : 'bg-red-500/10 border-red-500/30 text-red-800 dark:text-red-300'
                  }`}>
                    <div className="flex items-center gap-2 font-black text-sm mb-1">
                      {selectedAnswer === currentQ.isGreenwashing ? (
                        <>
                          <CheckCircle2 size={18} className="text-emerald-500" />
                          <span>Correct Answer! (+1 Point)</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle size={18} className="text-red-500" />
                          <span>Incorrect!</span>
                        </>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed font-medium">
                      {currentQ.explanation}
                    </p>
                  </div>

                  <button
                    onClick={handleNext}
                    className="
                      w-full py-3.5 rounded-2xl font-bold text-sm text-white
                      bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400
                      flex items-center justify-center gap-2 shadow-md transition-all
                    "
                  >
                    <span>{currentIdx < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'See Results'}</span>
                    <ArrowRight size={16} />
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            /* Quiz Completed Screen */
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 text-center space-y-6"
            >
              <div className="inline-flex p-4 rounded-3xl bg-gradient-to-tr from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 text-emerald-500 mb-2">
                <Sparkles size={40} />
              </div>

              <div>
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">Quiz Completed</span>
                <h3 className="text-3xl font-black mt-1">Score: {score}/{QUIZ_QUESTIONS.length}</h3>
                <div className="mt-3 inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-extrabold text-sm">
                  Badge Earned: {getBadgeTitle(score)}
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                {score >= 4
                  ? 'Impressive! You have sharp eco-detective skills and can easily spot deceptive sustainability claims.'
                  : 'Good effort! Keep checking products on TrueGreen AI to sharpen your greenwashing awareness.'}
              </p>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={copyShareScore}
                  className="flex-1 py-3 rounded-2xl text-xs font-bold bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-white flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  <Share2 size={14} />
                  {copied ? 'Copied to Clipboard!' : 'Share Score'}
                </button>
                <button
                  onClick={resetQuiz}
                  className="flex-1 py-3 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 flex items-center justify-center gap-2 shadow-md transition-all"
                >
                  <RotateCcw size={14} />
                  Play Again
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
