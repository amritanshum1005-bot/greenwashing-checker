import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  Bot,
  RefreshCw,
  Send,
  HelpCircle,
  ShieldCheck,
  Zap,
  AlertTriangle
} from 'lucide-react';
import { playVoiceStart, playVoiceStop, playButtonClick } from '../lib/sound_fx';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAnalyzeBrand?: (brandName: string) => void;
}

const PRESET_PROMPTS = [
  "Is Patagonia truly eco-friendly?",
  "Explain the Sin of Vagueness in greenwashing",
  "What is Ultra-Processed Food greenwashing?",
  "Audit Amul Dahi sustainability trust score",
  "How to verify organic certifications?"
];

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  onAnalyzeBrand
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [manualText, setManualText] = useState('');

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Initialize SpeechRecognition and SpeechSynthesis
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = 'en-US';

        rec.onstart = () => {
          setIsListening(true);
          setErrorMsg(null);
          playVoiceStart();
        };

        rec.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(currentTranscript);
        };

        rec.onerror = (event: any) => {
          console.warn('Speech recognition error:', event.error);
          setIsListening(false);
          playVoiceStop();
          if (event.error === 'not-allowed') {
            setErrorMsg('Microphone permission denied. Please allow microphone access or use text mode below.');
          } else if (event.error !== 'no-speech') {
            setErrorMsg(`Voice input error (${event.error}). Try typing below.`);
          }
        };

        rec.onend = () => {
          setIsListening(false);
          playVoiceStop();
        };

        recognitionRef.current = rec;
      }

      if ('speechSynthesis' in window) {
        synthRef.current = window.speechSynthesis;
      }
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
      if (synthRef.current) {
        try { synthRef.current.cancel(); } catch {}
      }
    };
  }, []);

  // Stop listening or speaking when modal closes
  useEffect(() => {
    if (!isOpen) {
      stopListening();
      stopSpeaking();
    }
  }, [isOpen]);

  const startListening = () => {
    playButtonClick();
    stopSpeaking();
    setTranscript('');
    setResponse('');
    setErrorMsg(null);

    if (!recognitionRef.current) {
      setErrorMsg('Speech recognition is not supported in your browser. Please use text input below.');
      return;
    }

    try {
      recognitionRef.current.start();
    } catch (err) {
      console.warn('Recognition start error:', err);
      try {
        recognitionRef.current.stop();
        setTimeout(() => recognitionRef.current?.start(), 200);
      } catch {}
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
    }
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  const speakText = (textToSpeak: string) => {
    if (!synthRef.current || isMuted || !textToSpeak) return;

    stopSpeaking();

    // Clean markdown symbols for cleaner voice narration
    const cleanText = textToSpeak
      .replace(/[*#_~`]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    // Try finding a natural English voice
    const voices = synthRef.current.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Natural') || v.lang.startsWith('en'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    synthRef.current.speak(utterance);
  };

  const handleAsk = async (queryText: string) => {
    if (!queryText.trim()) return;

    stopListening();
    stopSpeaking();
    setIsLoading(true);
    setErrorMsg(null);
    setTranscript(queryText);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              text: `Answer concisely as TG, the TrueGreen AI Assistant. Keep response under 3 sentences for clear voice listening: ${queryText}`
            }
          ]
        })
      });

      const data = await res.json();
      const aiText = data.text || 'I analyzed your request, but could not produce a response.';
      setResponse(aiText);
      speakText(aiText);

      // Check if user asked about a specific brand to navigate
      const brandMatch = queryText.match(/patagonia|zara|amul|nestle|h&m|method|seventh generation|coca-cola|red bull/i);
      if (brandMatch && onAnalyzeBrand) {
        onAnalyzeBrand(brandMatch[0]);
      }
    } catch (err) {
      console.error(err);
      const fallbackText = "Sorry, I had trouble processing that request. Please check your connection and try again.";
      setResponse(fallbackText);
      speakText(fallbackText);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/80 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          className="
            relative w-full max-w-xl overflow-hidden rounded-3xl
            bg-gradient-to-b from-slate-900/90 via-slate-900/95 to-slate-950/95
            border border-emerald-500/30 shadow-2xl shadow-emerald-500/20
            p-6 sm:p-8 flex flex-col items-center text-center
          "
        >
          {/* Top Bar Controls */}
          <div className="w-full flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold uppercase tracking-wider bg-emerald-950/60 px-3 py-1.5 rounded-full border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Ask TG Voice Mode</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  playButtonClick();
                  setIsMuted(!isMuted);
                  if (!isMuted) stopSpeaking();
                }}
                className={`p-2.5 rounded-full transition-all border ${
                  isMuted
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
                title={isMuted ? "Unmute Voice Output" : "Mute Voice Output"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <button
                onClick={() => {
                  playButtonClick();
                  onClose();
                }}
                className="p-2.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all border border-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Central 3D Audio Visualizer Orb */}
          <div className="relative my-6 flex items-center justify-center">
            {/* Outer Glowing Rings */}
            <motion.div
              animate={{
                scale: isListening ? [1, 1.3, 1] : isSpeaking ? [1, 1.2, 1] : 1,
                opacity: isListening ? [0.4, 0.8, 0.4] : isSpeaking ? [0.3, 0.6, 0.3] : 0.2
              }}
              transition={{ repeat: Infinity, duration: isListening ? 1.2 : 2, ease: "easeInOut" }}
              className={`absolute w-36 h-36 rounded-full blur-2xl ${
                isListening
                  ? 'bg-emerald-500'
                  : isSpeaking
                  ? 'bg-cyan-500'
                  : 'bg-indigo-500'
              }`}
            />

            <motion.div
              animate={{
                scale: isListening ? [1, 1.18, 1] : 1,
                rotate: 360
              }}
              transition={{
                rotate: { duration: 15, repeat: Infinity, ease: "linear" },
                scale: { duration: 1.5, repeat: Infinity, ease: "easeInOut" }
              }}
              className={`
                relative w-28 h-28 rounded-full p-1
                bg-gradient-to-tr ${
                  isListening
                    ? 'from-emerald-400 via-teal-500 to-cyan-400'
                    : isSpeaking
                    ? 'from-cyan-400 via-indigo-500 to-purple-500'
                    : 'from-slate-700 via-slate-800 to-emerald-900/60'
                } shadow-xl shadow-emerald-500/20 flex items-center justify-center
              `}
            >
              <button
                onClick={isListening ? stopListening : startListening}
                className="w-full h-full rounded-full bg-slate-950 flex flex-col items-center justify-center transition-transform active:scale-95 text-white"
              >
                {isListening ? (
                  <Mic className="w-10 h-10 text-emerald-400 animate-pulse" />
                ) : isSpeaking ? (
                  <Volume2 className="w-10 h-10 text-cyan-400 animate-bounce" />
                ) : (
                  <Bot className="w-10 h-10 text-slate-300 hover:text-emerald-400 transition-colors" />
                )}
              </button>
            </motion.div>

            {/* Audio Spectrum Waves */}
            <div className="absolute -bottom-4 flex items-center gap-1">
              {[0.4, 0.8, 1.2, 0.6, 1.0, 0.5, 0.9, 0.3].map((delay, idx) => (
                <motion.div
                  key={idx}
                  animate={{
                    height: isListening || isSpeaking ? [4, 18, 6, 24, 4] : [4, 6, 4]
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.8,
                    delay: delay * 0.2
                  }}
                  className={`w-1 rounded-full ${
                    isListening
                      ? 'bg-emerald-400'
                      : isSpeaking
                      ? 'bg-cyan-400'
                      : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Status Badge */}
          <div className="mb-4">
            <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${
              isListening
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 animate-pulse'
                : isSpeaking
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : isLoading
                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              {isListening
                ? "🎙️ Listening... Speak your question now"
                : isSpeaking
                ? "🔊 Speaking response..."
                : isLoading
                ? "🧠 TG is analyzing greenwashing claims..."
                : "Tap the mic icon or select a query to start"}
            </span>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full mb-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2 text-left"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {/* Transcript Display Box */}
          <div className="w-full mb-4 min-h-[70px] max-h-[140px] overflow-y-auto p-4 rounded-2xl bg-slate-950/60 border border-white/10 text-left">
            {transcript && (
              <div className="mb-2">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">You asked:</span>
                <p className="text-sm font-medium text-slate-200">{transcript}</p>
              </div>
            )}

            {response && (
              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> TG Response:
                </span>
                <p className="text-sm leading-relaxed text-emerald-100">{response}</p>
              </div>
            )}

            {!transcript && !response && !isLoading && (
              <p className="text-xs text-slate-500 italic text-center py-2">
                "Ask TG anything, e.g. 'Is Patagonia sustainable?' or 'What is greenwashing?'"
              </p>
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs text-indigo-400 py-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Retrieving sustainability audit data...</span>
              </div>
            )}
          </div>

          {/* Preset Voice Prompt Chips */}
          <div className="w-full mb-5">
            <div className="text-left text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Zap className="w-3 h-3 text-emerald-400" /> Quick Voice Queries
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_PROMPTS.map((promptText, i) => (
                <button
                  key={i}
                  onClick={() => handleAsk(promptText)}
                  className="
                    px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300
                    bg-white/5 hover:bg-emerald-500/20 hover:text-emerald-300 hover:border-emerald-500/40
                    border border-white/10 transition-all text-left
                  "
                >
                  {promptText}
                </button>
              ))}
            </div>
          </div>

          {/* Fallback Text Input & Action Row */}
          <div className="w-full flex gap-2">
            <input
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && manualText.trim()) {
                  handleAsk(manualText);
                  setManualText('');
                }
              }}
              placeholder="Or type a voice question here..."
              className="
                flex-grow px-4 py-3 rounded-2xl text-xs text-white placeholder-slate-500
                bg-slate-950/80 border border-white/15 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 outline-none
              "
            />

            <button
              onClick={() => {
                if (manualText.trim()) {
                  handleAsk(manualText);
                  setManualText('');
                } else if (isListening) {
                  stopListening();
                } else {
                  startListening();
                }
              }}
              className="
                px-4 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500
                text-white font-semibold text-xs shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all
              "
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4" /> Stop
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" /> Ask
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
