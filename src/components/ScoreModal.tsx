
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';

interface ScoreModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ScoreModal: React.FC<ScoreModalProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          >
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-xl max-w-lg w-full pointer-events-auto m-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">How We Score</h3>
                <button onClick={onClose} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
                <p>We analyze product marketing for common greenwashing tactics:</p>
                <div>
                  <h4 className="font-bold text-emerald-600">Low Risk</h4>
                  <p>Clear certifications (e.g., FairTrade, B-Corp), transparent supply chain information, and verifiable claims.</p>
                </div>
                <div>
                  <h4 className="font-bold text-amber-600">Medium Risk</h4>
                  <p>Vague environmental buzzwords (e.g., "all-natural", "eco-friendly") without supporting certifications, or inconsistent messaging.</p>
                </div>
                <div>
                  <h4 className="font-bold text-red-600">High Risk</h4>
                  <p>Misleading imagery, lack of any substantiation for claims, excessive marketing fluff, or known unethical practices.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ScoreModal;
