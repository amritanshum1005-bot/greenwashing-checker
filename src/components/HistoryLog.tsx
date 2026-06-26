import React from 'react';
import { motion } from 'motion/react';
import { Clock, X } from 'lucide-react';

interface HistoryLogProps {
  history: any[];
  onClose: () => void;
}

const HistoryLog: React.FC<HistoryLogProps> = ({ history, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
    >
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto border border-slate-200 dark:border-slate-800 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Clock className="text-indigo-500" />
            Analysis History
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4">
          {history.length === 0 ? (
            <p className="text-slate-500 dark:text-slate-400">No history yet.</p>
          ) : (
            history.slice().reverse().map((item, index) => (
              <div key={index} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                    item.risk_score === 'Low' ? 'bg-emerald-100 text-emerald-800' :
                    item.risk_score === 'Medium' ? 'bg-amber-100 text-amber-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {item.risk_score} Risk
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm line-clamp-2">{item.description || "No description"}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default HistoryLog;
