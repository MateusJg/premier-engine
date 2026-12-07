import React from 'react';
import { X, BookOpen, Brain, Target, Shield, HelpCircle, CheckCircle2, ChevronRight, Calculator, Flame } from 'lucide-react';

interface MetricsGlossaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  displayMode: 'elo' | 'fuerza';
  onToggleDisplayMode: (mode: 'elo' | 'fuerza') => void;
}

export const MetricsGlossaryModal: React.FC<MetricsGlossaryModalProps> = ({
  isOpen,
  onClose,
  displayMode,
  onToggleDisplayMode,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          title="Cerrar glosario"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 text-purple-400">
          <div className="p-2 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <BookOpen className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">
              Guía de Métricas: Elo, xG y Modelos Predictivos
            </h2>
            <p className="text-xs text-slate-400">
              Respuestas claras a los conceptos fundamentales utilizados por el motor de Machine Learning.
            </p>
          </div>
        </div>

        {/* Toggle Mode Option */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-cyan-400" />
              ¿Prefieres ver "Rating Elo" o "Fuerza General (0-100)"?
            </div>
            <div className="text-[11px] text-slate-400">
              Puedes cambiar el modo de visualización en la interfaz en cualquier momento.
            </div>
          </div>

          <div className="flex items-center bg-slate-900 rounded-lg p-1 border border-slate-800 shrink-0">
            <button
              onClick={() => onToggleDisplayMode('elo')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                displayMode === 'elo'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Rating Elo (Técnico)
            </button>
            <button
              onClick={() => onToggleDisplayMode('fuerza')}
              className={`px-3 py-1.5 rounded text-xs font-semibold transition ${
                displayMode === 'fuerza'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Fuerza (0-100)
            </button>
          </div>
        </div>

        {/* Section 1: ¿Qué es el Rating ELO y es necesario dejarlo? */}
        <div className="bg-slate-950/70 p-4.5 rounded-xl border border-purple-500/30 space-y-3">
          <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
            <Brain className="w-4 h-4 text-purple-400" />
            <h3>1. ¿Qué es el "RATING ELO" y por qué es necesario en el modelo?</h3>
          </div>

          <div className="text-xs text-slate-300 leading-relaxed space-y-2">
            <p>
              El <strong>Rating Elo</strong> es un sistema matemático inventado por el físico Arpad Elo (utilizado por el ajedrez internacional, la FIFA y los mejores modelos de datos deportivos como FiveThirtyEight y Opta). Mide la <strong>fuerza intrínseca real de un equipo</strong>, corrigiendo el engaño de la tabla de puntos tradicional.
            </p>

            <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 space-y-1.5">
              <div className="text-[11px] font-bold text-cyan-300">¿Cómo funciona en la práctica?</div>
              <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-1">
                <li>
                  <strong className="text-white">Pondera la calidad del rival:</strong> Ganarle al Manchester City en su estadio otorga muchos puntos Elo, mientras que ganarle a un recién ascendido apenas suma unos pocos.
                </li>
                <li>
                  <strong className="text-white">Castiga tropiezos inesperados:</strong> Si un equipo grande pierde ante un club inferior, su Elo cae drásticamente.
                </li>
              </ul>
            </div>

            <div className="text-xs text-slate-300">
              <strong className="text-amber-300">¿Es necesario dejarlo?</strong>
              <br />
              <strong>En el motor matemático: SÍ es vital</strong>, porque sin él la computadora no sabría calibrar la dificultad entre rivales al simular los 10,000 partidos. Sin embargo, <strong>en la pantalla</strong> puedes cambiarlo con el botón superior a <em>"Fuerza General (0-100)"</em> para leerlo de forma más intuitiva (ej. Man City = 96/100, Ipswich = 70/100).
            </div>
          </div>
        </div>

        {/* Section 2: ¿Qué es xG / xGA? */}
        <div className="bg-slate-950/70 p-4.5 rounded-xl border border-cyan-500/30 space-y-3">
          <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
            <Target className="w-4 h-4 text-cyan-400" />
            <h3>2. ¿Qué es "xG" (Goles Esperados) y "xGA" (Goles Esperados Concedidos)?</h3>
          </div>

          <div className="text-xs text-slate-300 leading-relaxed space-y-3">
            <p>
              En el fútbol, un gol real muchas veces depende de la suerte (un desvío fortuito o un penal inventado). Las métricas <strong>xG</strong> y <strong>xGA</strong> eliminan el azar y miden la <strong>calidad real de las ocasiones</strong> generadas y recibidas:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* xG */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-cyan-500/20">
                <div className="font-bold text-cyan-400 text-xs flex items-center gap-1">
                  <Target className="w-3.5 h-3.5" /> xG (Expected Goals / A Favor)
                </div>
                <p className="text-[11px] text-slate-300 mt-1">
                  Probabilidad estadística (de 0.0 a 1.0) de que cada remate termine en gol según la distancia, ángulo, pie utilizado y presión defensiva.
                </p>
                <div className="text-[10px] text-slate-400 mt-2 font-mono bg-slate-950 p-1.5 rounded">
                  Ejemplo: Un penal tiene <strong>0.76 xG</strong> (76% de probabilidad). Un tiro desde 35 metros tiene <strong>0.03 xG</strong>.
                </div>
              </div>

              {/* xGA */}
              <div className="bg-slate-900/90 p-3 rounded-lg border border-rose-500/20">
                <div className="font-bold text-rose-400 text-xs flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5" /> xGA (Expected Goals Against / En Contra)
                </div>
                <p className="text-[11px] text-slate-300 mt-1">
                  Mide el peligro de las ocasiones que el equipo <strong>le concede a sus rivales</strong>. Entre más bajo sea tu xGA, más sólida e impenetrable es tu defensa.
                </p>
                <div className="text-[10px] text-slate-400 mt-2 font-mono bg-slate-950 p-1.5 rounded">
                  Ejemplo: Liverpool concede solo <strong>0.81 xGA</strong> por partido (candado defensivo).
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 italic">
              💡 <em>En la ciencia de datos deportivos, un equipo con alto xG y bajo xGA ganará la gran mayoría de sus partidos en el mediano y largo plazo (regresión a la media).</em>
            </p>
          </div>
        </div>

        {/* Section 3: Bivariada Poisson Dixon-Coles y Monte Carlo */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
          <div className="font-bold text-slate-200 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-400" />
            3. ¿Cómo se traducen estas métricas en las probabilidades finales?
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            El motor calcula los parámetros de intensidad de gol <strong>&lambda; (Local)</strong> y <strong>&mu; (Visitante)</strong> integrando Elo, xG, factor de localía y las bajas de los jugadores. Luego ejecuta <strong>10,000 partidos virtuales (Monte Carlo)</strong> aplicando la distribución de Poisson con ajuste de Dixon-Coles, lo que arroja los porcentajes exactos de victoria, empate y derrota.
          </p>
        </div>

        {/* Section 4: Calibración, Brier Score y Sub-gestión */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
          <div className="font-bold text-slate-200 flex items-center gap-1.5">
            <Target className="w-4 h-4 text-emerald-400" />
            4. Brier Score, Calibración Empírica y Sub-gestión de Suplentes
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            &bull; <strong>Brier Score:</strong> Evalúa la calibración probabilística cuadrática ($BS \le 0.62$ en Premier League). A diferencia de predecir a ciegas, premia asignar mayor probabilidad a eventos reales observados.<br />
            &bull; <strong>Sub-gestión (Fondo de Armario):</strong> Cuando un titular habitual causa baja, el motor busca al mejor suplente disponible en su posición y mitiga hasta el 60% de la penalización según su rating.
          </p>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition"
          >
            Entendido, volver a la aplicación
          </button>
        </div>
      </div>
    </div>
  );
};
