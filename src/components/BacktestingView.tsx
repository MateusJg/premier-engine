import React, { useState, useMemo } from 'react';
import { Award, CheckCircle2, XCircle, BarChart3, TrendingUp, HelpCircle, Search, Filter, ArrowUpRight } from 'lucide-react';
import { runHistoricalBacktesting, BacktestedMatch, CalibrationBin } from '../utils/backtesting';
import { PREMIER_LEAGUE_TEAMS, Team } from '../data/premierLeagueData';

interface BacktestingViewProps {
  onSelectTeamsForSimulation?: (homeTeam: Team, awayTeam: Team) => void;
  onOpenGlossary?: () => void;
}

export const BacktestingView: React.FC<BacktestingViewProps> = ({
  onSelectTeamsForSimulation,
  onOpenGlossary,
}) => {
  const [filterTeam, setFilterTeam] = useState<string>('ALL');
  const [filterResult, setFilterResult] = useState<'ALL' | 'CORRECT' | 'WRONG'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Run backtesting evaluation (memoized)
  const summary = useMemo(() => {
    return runHistoricalBacktesting();
  }, []);

  const filteredMatches = useMemo(() => {
    return summary.partidos.filter((m) => {
      if (filterTeam !== 'ALL' && m.localId !== filterTeam && m.visitanteId !== filterTeam) {
        return false;
      }
      if (filterResult === 'CORRECT' && !m.acierto1X2) {
        return false;
      }
      if (filterResult === 'WRONG' && m.acierto1X2) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchStr = `${m.localNombre} ${m.visitanteNombre} ${m.fecha}`.toLowerCase();
        if (!matchStr.includes(q)) return false;
      }
      return true;
    });
  }, [summary.partidos, filterTeam, filterResult, searchQuery]);

  const handleInspectMatch = (m: BacktestedMatch) => {
    if (!onSelectTeamsForSimulation) return;
    const h = PREMIER_LEAGUE_TEAMS.find((t) => t.id === m.localId);
    const a = PREMIER_LEAGUE_TEAMS.find((t) => t.id === m.visitanteId);
    if (h && a) {
      onSelectTeamsForSimulation(h, a);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Title */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-cyan-400" /> Auditoría Cuantitativa & Backtesting
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                Jornadas 1 a 6 (40 Partidos Evaluados)
              </span>
            </div>
            <h2 className="text-xl font-black text-white mt-0.5">
              Calibración Empírica del Modelo Poisson Dixon-Coles
            </h2>
          </div>

          {onOpenGlossary && (
            <button
              onClick={onOpenGlossary}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 hover:text-white flex items-center gap-1.5 border border-slate-700 transition"
            >
              <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
              <span>Glosario Métrico</span>
            </button>
          )}
        </div>

        <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
          El <strong>Backtesting</strong> valida cuantitativamente la calidad de las probabilidades generadas frente a los resultados reales disputados en la temporada 2026/27. A diferencia de modelos que solo predicen un ganador binario, el motor <strong>PremPredict</strong> evalúa distribuciones de probabilidad calibradas mediante <strong>Brier Score</strong> y entropía cruzada (<strong>Log-Loss</strong>).
        </p>
      </div>

      {/* Main KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800/80 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Brier Score 1X2</span>
            <span className="text-[10px] font-mono text-cyan-400 font-bold bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-800/50">
              Óptimo &lt; 0.65
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-white">
              {summary.brierScorePromedio}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              vs 0.667 del azar (calibración sólida)
            </p>
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800/80 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Acierto 1X2 (Signo)</span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-800/50">
              {summary.aciertos1X2}/{summary.partidosEvaluados}
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-emerald-400">
              {summary.porcentajeAcierto1X2}%
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              vs 33.3% de predicción aleatoria
            </p>
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800/80 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Acierto Over 2.5</span>
            <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-950/40 px-1.5 py-0.5 rounded border border-indigo-800/50">
              {summary.aciertosOver25}/{summary.partidosEvaluados}
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-indigo-300">
              {summary.porcentajeOver25}%
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Goles totales &gt; 2.5
            </p>
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800/80 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Acierto Ambos Marcan</span>
            <span className="text-[10px] font-mono text-purple-400 font-bold bg-purple-950/40 px-1.5 py-0.5 rounded border border-purple-800/50">
              {summary.aciertosBTTS}/{summary.partidosEvaluados}
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-purple-300">
              {summary.porcentajeBTTS}%
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Mercado Both Teams To Score
            </p>
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800/80 shadow-md flex flex-col justify-between col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Log-Loss (Entropía)</span>
            <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-800/50">
              NLL
            </span>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black font-mono text-amber-300">
              {summary.logLossPromedio}
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Pérdida logarítmica normalizada
            </p>
          </div>
        </div>
      </div>

      {/* Reliability & Calibration Curves by Probability Bin */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4" /> Curva de Calibración & Fiabilidad
            </span>
            <h3 className="text-base font-bold text-white mt-0.5">
              Frecuencia Real Observada vs Probabilidad Asignada por el Modelo
            </h3>
          </div>
          <span className="text-xs text-slate-400 hidden sm:block">
            Un modelo bien calibrado cumple: Frecuencia Observada &asymp; Probabilidad Media
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {summary.calibracionBins.map((bin, idx) => (
            <div
              key={bin.rango}
              className="bg-slate-950/70 p-4 rounded-xl border border-slate-800/80 space-y-3"
            >
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200">{bin.rango}</span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {bin.prediccionesTotales} partidos
                </span>
              </div>

              {/* Observed vs Expected Visual Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-slate-400">Probabilidad Media:</span>
                  <span className="font-mono font-bold text-cyan-400">{bin.probabilidadMedia}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-500 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, bin.probabilidadMedia)}%` }}
                  />
                </div>

                <div className="flex justify-between text-[11px] pt-1">
                  <span className="text-slate-400">Acierto Real:</span>
                  <span className="font-mono font-bold text-emerald-400">{bin.frecuenciaObservada}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all"
                    style={{ width: `${Math.min(100, bin.frecuenciaObservada)}%` }}
                  />
                </div>
              </div>

              <div className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-900">
                {idx === 3 ? (
                  <span className="text-emerald-400 font-semibold">
                    &star; Alta fiabilidad: cuando el modelo asigna &gt;65%, la tasa de acierto alcanza el {bin.frecuenciaObservada}%.
                  </span>
                ) : (
                  <span>Dispersión esperada en rango medio por variabilidad de empates.</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Match History Table with Filters */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>Registro Detallado de Partidos Evaluados</span>
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                {filteredMatches.length} de {summary.partidosEvaluados}
              </span>
            </h3>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Search input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar club o fecha..."
                className="pl-8 pr-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Filter by team */}
            <select
              value={filterTeam}
              onChange={(e) => setFilterTeam(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-purple-500"
            >
              <option value="ALL">Todos los clubes (20)</option>
              {PREMIER_LEAGUE_TEAMS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.nombre}
                </option>
              ))}
            </select>

            {/* Filter by outcome */}
            <div className="flex items-center bg-slate-950 rounded-lg p-0.5 border border-slate-800">
              <button
                onClick={() => setFilterResult('ALL')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                  filterResult === 'ALL' ? 'bg-purple-600 text-white' : 'text-slate-400'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setFilterResult('CORRECT')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                  filterResult === 'CORRECT' ? 'bg-emerald-600 text-white' : 'text-slate-400'
                }`}
              >
                Acertados
              </button>
              <button
                onClick={() => setFilterResult('WRONG')}
                className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                  filterResult === 'WRONG' ? 'bg-rose-600 text-white' : 'text-slate-400'
                }`}
              >
                Fallados
              </button>
            </div>
          </div>
        </div>

        {/* Table of Matches */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/60">
                <th className="py-2.5 px-3">Fecha</th>
                <th className="py-2.5 px-3">Partido</th>
                <th className="py-2.5 px-3 text-center">Score Real</th>
                <th className="py-2.5 px-3 text-center">1X2 Real</th>
                <th className="py-2.5 px-3 text-center">Predicción 1X2 (%)</th>
                <th className="py-2.5 px-3 text-center">xG Predicho</th>
                <th className="py-2.5 px-3 text-center">Acierto Signo</th>
                <th className="py-2.5 px-3 text-center">Brier</th>
                <th className="py-2.5 px-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredMatches.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/40 transition">
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                    {m.fecha}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="font-semibold text-slate-200">
                      <span>{m.localNombre}</span>
                      <span className="text-slate-500 mx-1.5">vs</span>
                      <span>{m.visitanteNombre}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold whitespace-nowrap">
                    <span className="text-white px-2 py-0.5 bg-slate-950 rounded border border-slate-800">
                      {m.golesLocal} - {m.golesVisitante}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-black ${
                        m.resultadoReal === '1'
                          ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30'
                          : m.resultadoReal === 'X'
                          ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {m.resultadoReal}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-[11px] whitespace-nowrap">
                    <span className={m.prediccion.resultadoPredicho === '1' ? 'text-cyan-400 font-bold' : 'text-slate-400'}>
                      {m.prediccion.probLocal}%
                    </span>
                    <span className="text-slate-600 mx-1">/</span>
                    <span className={m.prediccion.resultadoPredicho === 'X' ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                      {m.prediccion.probEmpate}%
                    </span>
                    <span className="text-slate-600 mx-1">/</span>
                    <span className={m.prediccion.resultadoPredicho === '2' ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                      {m.prediccion.probVisitante}%
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-[11px] text-slate-300 whitespace-nowrap">
                    {m.prediccion.lambdaHome.toFixed(2)} - {m.prediccion.muAway.toFixed(2)}
                  </td>
                  <td className="py-2.5 px-3 text-center whitespace-nowrap">
                    {m.acierto1X2 ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40 text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Acertado
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 font-bold bg-rose-950/40 px-2 py-0.5 rounded border border-rose-800/40 text-[11px]">
                        <XCircle className="w-3.5 h-3.5" /> No acertado
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-[11px] text-slate-400">
                    {m.brierScore.toFixed(3)}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    {onSelectTeamsForSimulation && (
                      <button
                        onClick={() => handleInspectMatch(m)}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-purple-600 hover:text-white text-slate-300 text-[10px] font-semibold flex items-center gap-1 transition ml-auto"
                        title="Abrir este duelo en el simulador"
                      >
                        <span>Simular</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
