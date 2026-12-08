import React, { useMemo, useState, useEffect } from 'react';
import { X, Copy, Check, Users, QrCode } from 'lucide-react';
import { generateQrMatrix } from '../utils/qrCode';

interface QrModalProps {
  isOpen: boolean;
  roomCode: string;
  shareUrl: string;
  connectedStudentsCount: number;
  onClose: () => void;
}

export const QrModal: React.FC<QrModalProps> = ({
  isOpen,
  roomCode,
  shareUrl,
  connectedStudentsCount,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const matrix = useMemo(() => generateQrMatrix(shareUrl), [shareUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const size = matrix.length;
  const quietZone = 4;
  const viewBoxSize = size + quietZone * 2;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore fallback failure
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-sm p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
    >
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-xl bg-slate-900 border-2 border-amber-400 p-5 sm:p-7 shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/40">
              <QrCode className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="qr-modal-title"
                className="font-display text-xl sm:text-2xl font-extrabold text-white"
              >
                Acceso Rápido en Pizarra Digital
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Escanea con el móvil o tablet para entrar directamente a la sala {roomCode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar código QR gigante"
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-lg border-2 border-slate-600 text-slate-200 hover:text-white hover:bg-slate-800 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* High-contrast crisp local SVG QR Code */}
          <div className="md:col-span-6 flex items-center justify-center">
            <div className="bg-white p-3.5 sm:p-4 rounded-xl border-4 border-amber-300 shadow-xl">
              <svg
                viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                className="w-52 h-52 sm:w-64 sm:h-64 block"
                role="img"
                aria-label={`Código QR de acceso para la sala ${roomCode}`}
                shapeRendering="crispEdges"
              >
                <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
                {matrix.map((row, r) =>
                  row.map((dark, c) =>
                    dark ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c + quietZone}
                        y={r + quietZone}
                        width={1}
                        height={1}
                        fill="#090D16"
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>
          </div>

          {/* Room Code, Live Student Counter & URL Copy */}
          <div className="md:col-span-6 space-y-4">
            <div className="rounded-xl bg-slate-950 border-2 border-amber-400/70 p-4 text-center">
              <span className="block text-xs font-semibold text-amber-200 uppercase tracking-wider">
                Código de Sala
              </span>
              <span className="block font-mono text-5xl font-extrabold tracking-[0.22em] text-amber-300 mt-1 tabular-nums">
                {roomCode}
              </span>
            </div>

            <div className="rounded-xl bg-slate-950 border border-slate-700 p-3.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm text-slate-200 font-semibold">
                <Users className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Alumnos conectados</span>
              </div>
              <span className="font-mono text-xl font-extrabold text-emerald-300 tabular-nums">
                {connectedStudentsCount}
              </span>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="qr-modal-url-input"
                className="block text-xs font-semibold text-slate-300"
              >
                Enlace directo de acceso
              </label>
              <input
                id="qr-modal-url-input"
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="w-full min-h-[48px] px-3 py-2 rounded-lg bg-slate-950 border-2 border-slate-600 text-white font-mono text-xs sm:text-sm select-all focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleCopy}
                className={`arcade-btn w-full min-h-[48px] px-4 py-2.5 rounded-lg font-extrabold text-sm border-2 flex items-center justify-center gap-2 whitespace-nowrap ${
                  copied
                    ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>✓ ¡URL Copiada!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Copiar URL para Alumnos</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
