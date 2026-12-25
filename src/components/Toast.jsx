import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useWedding } from '../context/WeddingContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useWedding();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-6 left-1/2 z-[9995] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 flex-col gap-2.5 sm:left-auto sm:right-6 sm:translate-x-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isSuccess = toast.type === 'success';
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className={`pointer-events-auto flex items-start gap-3 border px-4 py-3.5 shadow-xl backdrop-blur-md ${
                isError
                  ? 'border-[#9E4F4F]/40 bg-[#0D231D]/95 text-[#FAF7F2]'
                  : isSuccess
                  ? 'border-[#C29D59]/50 bg-[#0D231D]/95 text-[#FAF7F2]'
                  : 'border-[#C29D59]/35 bg-[#0D231D]/92 text-[#FAF7F2]'
              }`}
            >
              {isError ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E08A8A]" strokeWidth={1.4} />
              ) : isSuccess ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C29D59]" strokeWidth={1.4} />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C29D59]" strokeWidth={1.4} />
              )}
              <p className="flex-1 text-sm leading-snug text-[#FAF7F2]/95">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#FAF7F2]/55 transition-colors hover:text-[#FAF7F2]"
                aria-label="Close notification"
              >
                <X className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
