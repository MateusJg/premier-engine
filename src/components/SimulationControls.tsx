import React from 'react';
import { Sliders, RotateCcw, Zap, Sparkles, Gauge } from 'lucide-react';
import { SimulationParameters } from '../utils/mlEngine';

interface SimulationControlsProps {
  parameters: SimulationParameters;
  onChangeParameters: (params: SimulationParameters) => void;
  onResetDefaults: () => void;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  parameters,
  onChangeParameters,
  onResetDefaults,
}) => {
  const updateParam = <K extends keyof SimulationParameters>(key: K, value: SimulationParameters[K]) => {
    onChangeParameters({
      ...parameters,
      [key]: value,
    });
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
            <Sliders className="w-4 h-4" /> Laboratorio de Simulación & Hiperparámetros ML
          </span>
          <h3 className="text-lg font-bold text-white mt-0.5">
            Sensibilidad de Factores & Decaimiento Exponencial
          </h3>
        </div>

        <button
          onClick={onResetDefaults}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Restablecer Óptimos
        </button>
      </div>

      {/* Scenario Presets Quick Bar */}
      <div className="bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 space-y-2">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-400" /> Presets Tácticos Preconfigurados (Escenarios What-If)
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() =>
              onChangeParameters({
                ...parameters,
                homeAdvantageWeight: 1.35,
                recencyDecayFactor: 0.85,
                fatigueHome: 0,
                fatigueAway: 3,
                tacticalTempo: 'frenetico',
              })
            }
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-left transition hover:border-amber-500/40 group"
          >
            <div className="text-xs font-bold text-white group-hover:text-amber-300">
              ⚡ Derbi Frenético
            </div>
            <div className="text-[10px] text-slate-400">
              Alta intensidad, fortín local y ritmo acelerado
            </div>
          </button>

          <button
            onClick={() =>
              onChangeParameters({
                ...parameters,
                homeAdvantageWeight: 1.15,
                recencyDecayFactor: 0.80,
                fatigueHome: 0,
                fatigueAway: 0,
                tacticalTempo: 'controlado',
              })
            }
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-left transition hover:border-blue-500/40 group"
          >
            <div className="text-xs font-bold text-white group-hover:text-blue-300">
              🛡️ Pizarra Cerrada
            </div>
            <div className="text-[10px] text-slate-400">
              Ritmo posicional cauto y pocas concesiones
            </div>
          </button>

          <button
            onClick={() =>
              onChangeParameters({
                ...parameters,
                homeAdvantageWeight: 1.25,
                recencyDecayFactor: 0.75,
                fatigueHome: 0,
                fatigueAway: 7,
                tacticalTempo: 'controlado',
              })
            }
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-left transition hover:border-purple-500/40 group"
          >
            <div className="text-xs font-bold text-white group-hover:text-purple-300">
              ✈️ Resaca Europea
            </div>
            <div className="text-[10px] text-slate-400">
              Fatiga visitante (+7%) tras viaje internacional
            </div>
          </button>

          <button
            onClick={() =>
              onChangeParameters({
                ...parameters,
                homeAdvantageWeight: 1.25,
                recencyDecayFactor: 0.82,
                fatigueHome: 0,
                fatigueAway: 0,
                tacticalTempo: 'equilibrado',
              })
            }
            className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-left transition hover:border-cyan-500/40 group"
          >
            <div className="text-xs font-bold text-white group-hover:text-cyan-300">
              ⚖️ Calibrado Óptimo
            </div>
            <div className="text-[10px] text-slate-400">
              Parámetros validados en backtesting empírico
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Factor Localía Slider */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-200">Factor de Localía (Home Advantage)</span>
            <span className="font-mono font-bold text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800">
              {parameters.homeAdvantageWeight.toFixed(2)}x
            </span>
          </div>
          <input
            type="range"
            min="1.00"
            max="1.45"
            step="0.01"
            value={parameters.homeAdvantageWeight}
            onChange={(e) => updateParam('homeAdvantageWeight', parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>1.00x (Cancha Neutral)</span>
            <span>1.25x (Media PL)</span>
            <span>1.45x (Fortín Anfield/Etihad)</span>
          </div>
        </div>

        {/* Decaimiento de Forma Exponencial */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-200">Decaimiento de Recencia (&gamma;)</span>
            <span className="font-mono font-bold text-purple-400 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-800">
              {parameters.recencyDecayFactor.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min="0.55"
            max="0.95"
            step="0.01"
            value={parameters.recencyDecayFactor}
            onChange={(e) => updateParam('recencyDecayFactor', parseFloat(e.target.value))}
            className="w-full accent-purple-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>0.55 (Solo última fecha)</span>
            <span>0.82 (Ponderación óptima)</span>
            <span>0.95 (Historial plano)</span>
          </div>
        </div>

        {/* Tempo Táctico */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-200">Ritmo / Tempo del Partido</span>
            <span className="font-mono font-bold text-amber-400 uppercase text-[11px]">
              {parameters.tacticalTempo}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 pt-1">
            {(['controlado', 'equilibrado', 'frenetico'] as const).map((tempo) => (
              <button
                key={tempo}
                onClick={() => updateParam('tacticalTempo', tempo)}
                className={`py-1.5 text-xs font-semibold rounded-lg capitalize border transition ${
                  parameters.tacticalTempo === tempo
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {tempo === 'frenetico' ? 'Frenético' : tempo}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-500">
            Afecta la tasa de volumen de llegadas esperadas (λ + μ).
          </p>
        </div>

        {/* Fatiga Local */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-200">Ajuste Físico / Fatiga Local</span>
            <span className={`font-mono font-bold px-2 py-0.5 rounded border text-[11px] ${
              parameters.fatigueHome < 0
                ? 'text-rose-400 bg-rose-950/40 border-rose-800'
                : 'text-slate-300 bg-slate-900 border-slate-800'
            }`}>
              {parameters.fatigueHome > 0 ? `+${parameters.fatigueHome}%` : `${parameters.fatigueHome}%`}
            </span>
          </div>
          <input
            type="range"
            min="-10"
            max="5"
            step="1"
            value={parameters.fatigueHome}
            onChange={(e) => updateParam('fatigueHome', parseInt(e.target.value, 10))}
            className="w-full accent-cyan-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>-10% (Desgaste UCL)</span>
            <span>0% (Descanso normal)</span>
            <span>+5% (Descansado)</span>
          </div>
        </div>

        {/* Fatiga Visitante */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-200">Ajuste Físico / Fatiga Visitante</span>
            <span className={`font-mono font-bold px-2 py-0.5 rounded border text-[11px] ${
              parameters.fatigueAway < 0
                ? 'text-rose-400 bg-rose-950/40 border-rose-800'
                : 'text-slate-300 bg-slate-900 border-slate-800'
            }`}>
              {parameters.fatigueAway > 0 ? `+${parameters.fatigueAway}%` : `${parameters.fatigueAway}%`}
            </span>
          </div>
          <input
            type="range"
            min="-10"
            max="5"
            step="1"
            value={parameters.fatigueAway}
            onChange={(e) => updateParam('fatigueAway', parseInt(e.target.value, 10))}
            className="w-full accent-rose-400 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>-10% (Desgaste/Viaje)</span>
            <span>0% (Descanso normal)</span>
            <span>+5% (Descansado)</span>
          </div>
        </div>

        {/* Iteraciones Monte Carlo */}
        <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-slate-200">Muestra Monte Carlo</span>
            <span className="font-mono font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800">
              {parameters.monteCarloIterations.toLocaleString()} partidos
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 pt-1">
            {[2500, 10000, 25000].map((n) => (
              <button
                key={n}
                onClick={() => updateParam('monteCarloIterations', n)}
                className={`py-1.5 text-xs font-semibold rounded-lg font-mono border transition ${
                  parameters.monteCarloIterations === n
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {n >= 1000 ? `${n / 1000}k` : n}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-500">
            A mayor número de réplicas, menor varianza estocástica en marcadores extremos.
          </p>
        </div>
      </div>
    </div>
  );
};
