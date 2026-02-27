import React, { useState } from 'react';
import { Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PinLockProps {
  onSuccess: () => void;
}

export default function PinLock({ onSuccess }: PinLockProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const CORRECT_PIN = '415709';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === CORRECT_PIN) {
      onSuccess();
    } else {
      setError(true);
      setPin('');
      setTimeout(() => setError(false), 2000);
    }
  };

  const handleNumberClick = (num: string) => {
    if (pin.length < 6) {
      setPin(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-900 p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-slate-800 rounded-[2.5rem] p-8 shadow-2xl border border-slate-700 text-center"
      >
        <div className="w-20 h-20 bg-brand/10 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-brand" />
        </div>

        <h1 className="text-2xl font-bold text-white mb-2">Security Lock</h1>
        <p className="text-slate-400 text-sm mb-8">Enter your 6-digit security PIN to access Shree Sai Shradha Construction Management</p>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex justify-center gap-3">
            {[...Array(6)].map((_, i) => (
              <div 
                key={i}
                className={`w-10 h-12 rounded-xl border-2 flex items-center justify-center text-xl font-bold transition-all ${
                  pin.length > i 
                    ? 'border-brand bg-brand/10 text-white' 
                    : 'border-slate-700 bg-slate-900/50 text-slate-600'
                } ${error ? 'border-red-500 animate-shake' : ''}`}
              >
                {pin.length > i ? '•' : ''}
              </div>
            ))}
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center justify-center gap-2 text-red-400 text-sm font-medium"
              >
                <AlertCircle className="w-4 h-4" />
                Incorrect PIN. Please try again.
              </motion.div>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-3 gap-4 max-w-[280px] mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
              <button
                key={num}
                type="button"
                onClick={() => handleNumberClick(num)}
                className="w-16 h-16 rounded-2xl bg-slate-700/50 hover:bg-slate-700 text-white text-xl font-bold transition-colors flex items-center justify-center"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={handleDelete}
              className="w-16 h-16 rounded-2xl bg-slate-700/50 hover:bg-slate-700 text-white text-sm font-bold transition-colors flex items-center justify-center"
            >
              DEL
            </button>
            <button
              type="button"
              onClick={() => handleNumberClick('0')}
              className="w-16 h-16 rounded-2xl bg-slate-700/50 hover:bg-slate-700 text-white text-xl font-bold transition-colors flex items-center justify-center"
            >
              0
            </button>
            <button
              type="submit"
              disabled={pin.length !== 6}
              className="w-16 h-16 rounded-2xl bg-brand hover:bg-brand/90 disabled:opacity-50 disabled:cursor-not-allowed text-white transition-colors flex items-center justify-center shadow-lg shadow-brand/20"
            >
              <ShieldCheck className="w-6 h-6" />
            </button>
          </div>
        </form>

        <div className="mt-10 pt-6 border-t border-slate-700/50">
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-medium">Authorized Access Only</p>
        </div>
      </motion.div>
    </div>
  );
}
