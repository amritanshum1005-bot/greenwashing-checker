import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Camera,
  RefreshCw,
  Sparkles,
  AlertCircle,
  Receipt,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  RotateCcw
} from 'lucide-react';
import { playScanBeep, playAnalysisSuccess, playRiskAlert, playButtonClick } from '../lib/sound_fx';

interface CameraScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

export type ScanMode = 'label' | 'receipt';

export interface ReceiptItem {
  item_name: string;
  brand: string;
  risk_level: 'Low' | 'Medium' | 'High';
  status: 'Trusted' | 'Moderate' | 'Warning';
  note: string;
}

export interface EcoSwap {
  original_item: string;
  suggested_swap: string;
  reason: string;
}

export interface ReceiptResult {
  store_name: string;
  receipt_date: string;
  total_items_count: number;
  basket_sustainability_score: number;
  basket_status: 'Trusted' | 'Moderate' | 'Warning';
  summary: string;
  line_items: ReceiptItem[];
  eco_swaps: EcoSwap[];
}

export default function CameraScannerModal({ isOpen, onClose, onCapture }: CameraScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [scanMode, setScanMode] = useState<ScanMode>('label');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Receipt Analysis Results State
  const [receiptResult, setReceiptResult] = useState<ReceiptResult | null>(null);

  // Start camera stream
  const startCamera = async (mode: 'environment' | 'user') => {
    setIsInitializing(true);
    setCameraError(null);

    // Stop existing stream if active
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: mode },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsInitializing(false);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError('Camera access unavailable or permission denied. Please allow camera access.');
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    if (isOpen && !receiptResult) {
      startCamera(facingMode);
    } else if (!isOpen) {
      stopCamera();
      setReceiptResult(null);
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode, receiptResult]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const toggleFacingMode = () => {
    playButtonClick();
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const handleSnap = () => {
    if (!videoRef.current || !canvasRef.current) return;
    playScanBeep();
    setIsCapturing(true);

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      async (blob) => {
        setIsCapturing(false);
        if (!blob) return;

        const capturedFile = new File([blob], `${scanMode}_scan_${Date.now()}.jpg`, { type: 'image/jpeg' });

        if (scanMode === 'label') {
          onCapture(capturedFile);
          onClose();
        } else {
          // Receipt Audit Mode
          setIsAnalyzing(true);
          stopCamera();

          const formData = new FormData();
          formData.append('file', capturedFile);

          try {
            const response = await fetch('/api/analyze-receipt', {
              method: 'POST',
              body: formData,
            });
            const data: ReceiptResult = await response.json();
            setReceiptResult(data);

            if (data.basket_sustainability_score >= 70) {
              playAnalysisSuccess();
            } else {
              playRiskAlert();
            }
          } catch (err) {
            console.error('Receipt upload error:', err);
            alert('Receipt analysis failed. Please try again.');
          } finally {
            setIsAnalyzing(false);
          }
        }
      },
      'image/jpeg',
      0.9
    );
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="
            relative w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col
            rounded-3xl border border-white/20 dark:border-white/10
            bg-slate-900 shadow-2xl shadow-emerald-500/20 text-white my-auto
          "
        >
          {/* Top Header & Mode Switcher */}
          <div className="p-4 sm:p-5 flex flex-col gap-3 border-b border-white/10 bg-slate-900/90 z-20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 text-white shadow-md">
                  {scanMode === 'receipt' ? <Receipt size={18} /> : <Camera size={18} />}
                </div>
                <div>
                  <h3 className="text-base font-bold tracking-tight">
                    {scanMode === 'receipt' ? 'Supermarket Receipt AI Auditor' : 'AI Live Camera & Barcode Scanner'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {scanMode === 'receipt'
                      ? 'Align grocery bill or receipt to calculate total basket score'
                      : 'Position label or barcode within target reticle'}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-all shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {/* Mode Switcher Pills */}
            {!receiptResult && (
              <div className="flex items-center p-1 rounded-2xl bg-slate-950/80 border border-white/10 gap-1">
                <button
                  onClick={() => {
                    playButtonClick();
                    setScanMode('label');
                  }}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    scanMode === 'label'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <FileText size={14} /> Label &amp; Barcode
                </button>
                <button
                  onClick={() => {
                    playButtonClick();
                    setScanMode('receipt');
                  }}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                    scanMode === 'receipt'
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Receipt size={14} /> Grocery Receipt Audit
                </button>
              </div>
            )}
          </div>

          {/* Analyzing Loading State */}
          {isAnalyzing && (
            <div className="w-full aspect-[4/3] bg-slate-950 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                className="w-12 h-12 border-4 border-cyan-400 border-t-transparent rounded-full"
              />
              <div>
                <h4 className="text-sm font-bold text-cyan-300">Auditing Grocery Receipt Line Items...</h4>
                <p className="text-xs text-slate-400 mt-1">Extracting line items, calculating basket score &amp; greenwashing risks</p>
              </div>
            </div>
          )}

          {/* Receipt Audit Result View */}
          {receiptResult && !isAnalyzing && (
            <div className="p-5 sm:p-6 overflow-y-auto max-h-[70vh] space-y-5 bg-slate-950/60">
              {/* Overall Basket Score Header Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900 to-slate-900/90 border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="flex items-center justify-center sm:justify-start gap-2">
                    <span className="text-xs uppercase font-bold tracking-wider text-slate-400">{receiptResult.store_name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300 border border-white/10">
                      {receiptResult.total_items_count} items parsed
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">Basket Sustainability Rating</h3>
                  <p className="text-xs text-slate-300 max-w-sm leading-relaxed">{receiptResult.summary}</p>
                </div>

                {/* Score Circle */}
                <div className="flex flex-col items-center shrink-0">
                  <div className={`
                    w-20 h-20 rounded-full flex flex-col items-center justify-center border-4 shadow-lg ${
                      receiptResult.basket_status === 'Trusted'
                        ? 'border-emerald-500 bg-emerald-950/40 text-emerald-400 shadow-emerald-500/20'
                        : receiptResult.basket_status === 'Moderate'
                        ? 'border-amber-500 bg-amber-950/40 text-amber-400 shadow-amber-500/20'
                        : 'border-red-500 bg-red-950/40 text-red-400 shadow-red-500/20'
                    }
                  `}>
                    <span className="text-2xl font-black">{receiptResult.basket_sustainability_score}</span>
                    <span className="text-[9px] font-bold uppercase tracking-wider">/ 100</span>
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest mt-1.5 ${
                    receiptResult.basket_status === 'Trusted' ? 'text-emerald-400' : receiptResult.basket_status === 'Moderate' ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {receiptResult.basket_status} Basket
                  </span>
                </div>
              </div>

              {/* Line Items Breakdown Table */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <FileText size={14} className="text-cyan-400" /> Parsed Line Items ({receiptResult.line_items.length})
                </h4>

                <div className="space-y-2">
                  {receiptResult.line_items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-slate-900/80 border border-white/10 flex items-start justify-between gap-3 text-left"
                    >
                      <div className="space-y-1 flex-grow">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{item.item_name}</span>
                          <span className="text-[10px] text-slate-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">{item.brand}</span>
                        </div>
                        <p className="text-[11px] text-slate-300">{item.note}</p>
                      </div>

                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 border ${
                        item.status === 'Trusted'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : item.status === 'Moderate'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-red-500/20 text-red-300 border-red-500/40'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Suggested Eco Swaps */}
              {receiptResult.eco_swaps && receiptResult.eco_swaps.length > 0 && (
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <ShieldCheck size={14} /> Recommended Eco-Swaps
                  </h4>

                  <div className="grid grid-cols-1 gap-2.5">
                    {receiptResult.eco_swaps.map((swap, idx) => (
                      <div key={idx} className="p-3.5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 flex flex-col gap-1 text-left">
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                          <span className="line-through text-slate-400 font-normal">{swap.original_item}</span>
                          <ArrowRight size={12} className="text-emerald-400 shrink-0" />
                          <span className="text-emerald-300">{swap.suggested_swap}</span>
                        </div>
                        <p className="text-[11px] text-emerald-200/80">{swap.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 flex gap-2">
                <button
                  onClick={() => {
                    playButtonClick();
                    setReceiptResult(null);
                  }}
                  className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-all flex items-center justify-center gap-2"
                >
                  <RotateCcw size={14} /> Audit Another Receipt
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-white transition-all shadow-lg shadow-emerald-500/20"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* Camera Viewport (When not showing receipt results) */}
          {!receiptResult && !isAnalyzing && (
            <>
              <div className="relative w-full aspect-[4/3] bg-black overflow-hidden flex items-center justify-center">
                <canvas ref={canvasRef} className="hidden" />

                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />

                {isInitializing && (
                  <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center gap-3 z-10">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-10 h-10 border-3 border-emerald-400 border-t-transparent rounded-full"
                    />
                    <span className="text-xs font-semibold text-emerald-400">Initializing Camera...</span>
                  </div>
                )}

                {cameraError && (
                  <div className="absolute inset-0 bg-slate-900/95 p-6 flex flex-col items-center justify-center text-center gap-4 z-10">
                    <div className="p-3 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                      <AlertCircle size={28} />
                    </div>
                    <div className="max-w-xs space-y-1">
                      <h4 className="text-sm font-bold text-slate-200">Camera Permission Required</h4>
                      <p className="text-xs text-slate-400">{cameraError}</p>
                    </div>
                    <button
                      onClick={() => startCamera(facingMode)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 text-white hover:bg-emerald-400 transition-all flex items-center gap-2"
                    >
                      <RefreshCw size={14} /> Retry Camera
                    </button>
                  </div>
                )}

                {/* AR Reticle Overlay */}
                {!cameraError && !isInitializing && (
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
                    <div className={`
                      relative w-full max-w-xs transition-all duration-300 rounded-2xl border-2
                      ${scanMode === 'receipt'
                        ? 'aspect-[3/4] border-cyan-400/50 bg-cyan-500/5 shadow-[0_0_30px_rgba(6,182,212,0.25)]'
                        : 'aspect-[4/3] border-emerald-400/50 bg-emerald-500/5 shadow-[0_0_30px_rgba(16,185,129,0.25)]'}
                    `}>
                      {/* Corner Brackets */}
                      <div className={`absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 rounded-tl-xl ${scanMode === 'receipt' ? 'border-cyan-400' : 'border-emerald-400'}`} />
                      <div className={`absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 rounded-tr-xl ${scanMode === 'receipt' ? 'border-cyan-400' : 'border-emerald-400'}`} />
                      <div className={`absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 rounded-bl-xl ${scanMode === 'receipt' ? 'border-cyan-400' : 'border-emerald-400'}`} />
                      <div className={`absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 rounded-br-xl ${scanMode === 'receipt' ? 'border-cyan-400' : 'border-emerald-400'}`} />

                      {/* Laser Beam Animation */}
                      <motion.div
                        animate={{ y: ['0%', '100%', '0%'] }}
                        transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                        className={`w-full h-1 shadow-md ${scanMode === 'receipt' ? 'bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-cyan-400' : 'bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-emerald-400'}`}
                      />

                      {/* Top AR Badge */}
                      <div className="absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/20 text-[10px] font-bold text-white flex items-center gap-1">
                        <Sparkles size={11} className={scanMode === 'receipt' ? 'text-cyan-400 animate-pulse' : 'text-emerald-400 animate-pulse'} />
                        {scanMode === 'receipt' ? 'Gemini Receipt OCR' : 'Gemini Vision AR'}
                      </div>
                    </div>

                    <p className="mt-4 text-xs font-bold text-white/90 bg-slate-900/80 px-3 py-1 rounded-full backdrop-blur-md border border-white/10">
                      {scanMode === 'receipt' ? 'Align grocery bill or receipt top to bottom' : 'Hold steady to capture label or barcode'}
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Toolbar Controls */}
              <div className="p-5 flex items-center justify-around bg-slate-900 border-t border-white/10">
                <button
                  onClick={toggleFacingMode}
                  disabled={!!cameraError || isInitializing}
                  className="p-3 rounded-2xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-all disabled:opacity-50 flex items-center gap-2 text-xs font-bold"
                  title="Switch camera"
                >
                  <RefreshCw size={16} /> Flip
                </button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={handleSnap}
                  disabled={!!cameraError || isInitializing || isCapturing}
                  className={`
                    w-16 h-16 rounded-full p-1 shadow-lg disabled:opacity-50 disabled:shadow-none
                    flex items-center justify-center transition-all ${
                      scanMode === 'receipt'
                        ? 'bg-gradient-to-tr from-cyan-500 via-blue-400 to-cyan-400 shadow-cyan-500/40'
                        : 'bg-gradient-to-tr from-emerald-500 via-cyan-400 to-emerald-400 shadow-emerald-500/40'
                    }
                  `}
                >
                  <div className="w-full h-full rounded-full border-2 border-slate-900 bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    {isCapturing ? (
                      <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-white shadow-inner" />
                    )}
                  </div>
                </motion.button>

                <button
                  onClick={onClose}
                  className="p-3 rounded-2xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-all text-xs font-bold"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
