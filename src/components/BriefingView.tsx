import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Heart,
  Swords,
  Timer,
  Trophy,
  BookOpen,
  Gamepad2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { retroAudio } from '../utils/audio';

interface BriefingViewProps {
  onContinueToLobby: () => void;
  hasSavedProgress: boolean;
}

export const BriefingView: React.FC<BriefingViewProps> = ({
  onContinueToLobby,
  hasSavedProgress,
}) => {
  return (
    <main className="w-full max-w-[1360px] mx-auto px-3 sm:px-4 py-3.5 sm:py-5 space-y-4">
      {/* Top Briefing Hero */}
      <section className="rounded-xl border-2 border-sky-400/75 bg-slate-900 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-lg">
        <div className="space-y-2 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-sky-300">
            <span>Vista 0 · Briefing Arcade</span>
            <span aria-hidden="true">·</span>
            <span>2º SMR · Servicios en Red (UT3: DNS)</span>
            <span aria-hidden="true">·</span>
            <span>Accesibilidad DUA</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight text-balance leading-tight">
            Cómo Jugar y Reglas de la Misión
          </h1>

          <p className="text-sm text-slate-200 leading-relaxed">
            Sesión estructurada en dos bloques cerrados:{' '}
            <strong>20 min Campaña + 10 min Gran Final</strong>. Repasa las reglas de la{' '}
            <strong>Campaña por 4 Mundos</strong>, la mecánica de supervivencia de la{' '}
            <strong>Arena Final</strong> y cómo se genera tu informe PDF final para el profesor.
          </p>
        </div>

        <div className="shrink-0 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              retroAudio.playCoin();
              onContinueToLobby();
            }}
            className="arcade-btn min-h-[48px] px-5 py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-extrabold text-sm sm:text-base border-2 border-sky-200 shadow-[0_4px_0_0_#0284c7] flex items-center justify-center gap-2.5 whitespace-nowrap"
          >
            <span>
              {hasSavedProgress
                ? 'Continuar al Lobby de Misión'
                : 'Entendido, ir al Lobby'}
            </span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 3-Card Mechanics Overview (Bento Grid) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {/* Card 1: Acto 1 Campaign */}
        <article className="rounded-xl border-2 border-sky-500/60 bg-slate-900 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-sky-300">
              <Gamepad2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                1. Acto 1: Campaña en 4 Mundos
              </h2>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Cada mundo recrea una máquina arcade clásica sobre un taller real de clase
              (<strong>Glitch</strong> 192.168.1.0/24 y <strong>Pixel</strong>{' '}
              172.30.10.0/24):
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Test Táctico:</strong> 4 opciones rápidas sobre puertos, zonas e IIS.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Constructor DUA y CMD:</strong> rellena huecos pulsando chips del
                  Banco de Conceptos o ejecuta comandos reales en{' '}
                  <code className="font-mono text-emerald-300">cmd.exe</code>.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Timer className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Bloque cerrado de 20 min (20:00):</strong> cronómetro regresivo
                  en la barra superior; si llega a <code className="font-mono">00:00</code>,
                  la campaña se cierra conservando los puntos acumulados.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Heart className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>3 Vidas por Mundo:</strong> cada fallo resta 1 paquete y muestra
                  una pista inteligente; si llegas a 0 reinicias ese mundo.
                </span>
              </li>
            </ul>
          </div>
        </article>

        {/* Card 2: Acto 2 Arena Final */}
        <article className="rounded-xl border-2 border-purple-500/70 bg-slate-900 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-purple-300">
              <Swords className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                2. Acto 2: Arena Final (10 min)
              </h2>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Compite en sala común de 4 caracteres contra compañeros en local y 4
              rivales de aula simulados:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <Timer className="w-4 h-4 text-purple-300 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Reloj Maestro de Sala (10:00):</strong> corre en paralelo al
                  duelo; si llega a <code className="font-mono">00:00</code> antes de
                  quedar un único superviviente, ordena el Top 3 por tiempo restante y
                  puntuación.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Timer className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Reloj individual de 60s:</strong> cuenta atrás continua. Cada
                  acierto suma <strong>+6 segundos</strong> y puntos de Arena.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Penalización crítica (5s):</strong> si fallas, los botones se
                  bloquean 5 segundos para leer la solución y debes{' '}
                  <strong>repetir bien esa misma pregunta</strong> antes de avanzar.
                </span>
              </li>
            </ul>
          </div>
        </article>

        {/* Card 3: Rewards, Telemetry & PDF */}
        <article className="rounded-xl border-2 border-amber-400/70 bg-slate-900 p-5 space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-amber-300">
              <Trophy className="w-5 h-5 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-white">
                3. Podio, Telemetría y PDF
              </h2>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Al finalizar toda la misión obtienes tu clasificación y un documento oficial
              listo para entregar al profesor:
            </p>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Top 3 (Oro, Plata, Bronce):</strong> desbloquea chapa SVG
                  animada y Diploma Oficial Especial. Del 4º en adelante, Informe Oficial.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <BookOpen className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong>Telemetría y Factor 2.2x:</strong> mide tu tiempo activo neto
                  (descontando pausas &gt;3 min) y estima el tiempo equivalente en
                  máquinas virtuales Windows reales.
                </span>
              </li>
            </ul>
          </div>
        </article>
      </section>

      {/* Bottom CTA Bar */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            retroAudio.playLevelStart();
            onContinueToLobby();
          }}
          className="arcade-btn w-full sm:w-auto min-h-[52px] px-7 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-base border-2 border-emerald-200 shadow-[0_4px_0_0_#047857] flex items-center justify-center gap-2.5"
        >
          <span>Ir al Lobby de Identificación y Empezar</span>
          <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </main>
  );
};
