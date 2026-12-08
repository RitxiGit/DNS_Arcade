import React, { useState, useEffect, useRef } from 'react';
import { Lock, X, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ProfessorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const TEACHER_CODE = '30031976';

export const ProfessorModal: React.FC<ProfessorModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setCode('');
      setErrorMsg('');
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code === TEACHER_CODE) {
      setErrorMsg('');
      onSuccess();
      onClose();
    } else {
      setErrorMsg('Código docente incorrecto');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="professor-modal-title"
    >
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-xl bg-slate-900 border-2 border-amber-400 p-5 sm:p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/40">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="professor-modal-title"
                className="text-lg font-bold text-white"
              >
                Acceso Modo Profesor
              </h2>
              <p className="text-xs text-slate-300">
                Introduce el código numérico docente de 8 dígitos
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal docente"
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="teacher-code-input"
              className="block text-sm font-medium text-slate-200 mb-1.5"
            >
              Contraseña numérica
            </label>
            <input
              ref={inputRef}
              id="teacher-code-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={8}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              placeholder="••••••••"
              className="w-full min-h-[48px] px-4 py-2 rounded-lg bg-slate-950 border-2 border-slate-600 focus:border-amber-400 focus:outline-none text-white font-mono text-lg tracking-widest"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg bg-red-950/80 border border-red-500 px-3 py-2.5 text-sm font-semibold text-red-200"
            >
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="arcade-btn min-h-[48px] px-4 py-2 rounded-lg border-2 border-slate-600 text-slate-200 font-semibold hover:bg-slate-800 whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="arcade-btn min-h-[48px] px-5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold border-2 border-amber-300 hover:bg-amber-300 flex items-center gap-2 whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Validar Acceso</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
