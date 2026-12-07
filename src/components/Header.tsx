import { Trophy, Activity, Sparkles, SlidersHorizontal, Table, Share2, HelpCircle, Users, Award, RefreshCw } from 'lucide-react';

export type ActiveTab = 'simulator' | 'fixtures' | 'table' | 'radar' | 'squads' | 'backtesting';
export type OddsFormat = 'percent' | 'decimal' | 'fractional' | 'american';

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  oddsFormat: OddsFormat;
  setOddsFormat: (format: OddsFormat) => void;
  onOpenQuickShare: () => void;
  onOpenGlossary: () => void;
  displayMode: 'elo' | 'fuerza';
  setDisplayMode: (mode: 'elo' | 'fuerza') => void;
  onOpenUpdateResults?: () => void;
  playedMatchesCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  oddsFormat,
  setOddsFormat,
  onOpenQuickShare,
  onOpenGlossary,
  displayMode,
  setDisplayMode,
  onOpenUpdateResults,
  playedMatchesCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-400 p-0.5 shadow-lg shadow-purple-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                  PremPredict
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  Premier League 2026/27
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                Pronósticos Cuantitativos &middot; Modelos Poisson Dixon-Coles &middot; Monte Carlo
              </p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800/80 text-sm">
            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'simulator'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Simulador</span>
            </button>
            <button
              onClick={() => setActiveTab('fixtures')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'fixtures'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Jornadas & Calendario</span>
            </button>
            <button
              onClick={() => setActiveTab('squads')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'squads'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Plantillas 2026/27</span>
            </button>
            <button
              onClick={() => setActiveTab('radar')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'radar'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Comparativa</span>
            </button>
            <button
              onClick={() => setActiveTab('table')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'table'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Table className="w-4 h-4" />
              <span>Tabla & xG</span>
            </button>
            <button
              onClick={() => setActiveTab('backtesting')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'backtesting'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Award className="w-4 h-4 text-cyan-400" />
              <span>Backtesting</span>
            </button>
          </nav>

          {/* Right Controls: Elo/Fuerza, Odds Format, Glossary & Action */}
          <div className="flex items-center space-x-2">
            {/* Elo vs Fuerza toggle */}
            <div className="hidden lg:flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-xs">
              <button
                onClick={() => setDisplayMode('elo')}
                className={`px-2 py-1 rounded font-medium transition ${
                  displayMode === 'elo'
                    ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Mostrar valores de Rating Elo (1600-2000)"
              >
                Elo
              </button>
              <button
                onClick={() => setDisplayMode('fuerza')}
                className={`px-2 py-1 rounded font-medium transition ${
                  displayMode === 'fuerza'
                    ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Mostrar escala intuitiva de Fuerza (0-100)"
              >
                Fuerza (0-100)
              </button>
            </div>

            {/* Odds Format Selector */}
            <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-xs">
              <button
                onClick={() => setOddsFormat('percent')}
                className={`px-2 py-1 rounded font-medium ${
                  oddsFormat === 'percent'
                    ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Mostrar porcentajes de probabilidad"
              >
                %
              </button>
              <button
                onClick={() => setOddsFormat('decimal')}
                className={`px-2 py-1 rounded font-medium ${
                  oddsFormat === 'decimal'
                    ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Mostrar cuota decimal europea"
              >
                1.X.2
              </button>
            </div>

            {/* Update Match Results Button */}
            {onOpenUpdateResults && (
              <button
                onClick={onOpenUpdateResults}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600/20 to-teal-600/20 hover:from-emerald-600/30 hover:to-teal-600/30 border border-emerald-500/40 text-emerald-300 hover:text-white transition text-xs font-bold shadow-sm shadow-emerald-500/10 cursor-pointer"
                title="Actualizar resultados de los partidos que se van jugando"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span className="hidden sm:inline">Actualizar Resultados</span>
                <span className="sm:hidden">Resultados</span>
                {playedMatchesCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-emerald-500/30 text-emerald-200 text-[10px] font-mono border border-emerald-500/40">
                    {playedMatchesCount}
                  </span>
                )}
              </button>
            )}

            {/* Glossary / Help Button */}
            <button
              onClick={onOpenGlossary}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/50 text-slate-300 hover:text-white transition text-xs font-semibold"
              title="¿Qué es Elo, xG, xGA y Poisson? Abrir Guía Explicativa"
            >
              <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden sm:inline">Glosario xG / Elo</span>
            </button>

            {/* Share button */}
            <button
              onClick={onOpenQuickShare}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition"
              title="Compartir o exportar pronóstico"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex md:hidden overflow-x-auto py-2 space-x-1 border-t border-slate-800/60 no-scrollbar text-xs">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === 'simulator' ? 'bg-purple-600 text-white' : 'text-slate-400'
            }`}
          >
            Simulador
          </button>
          <button
            onClick={() => setActiveTab('fixtures')}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === 'fixtures' ? 'bg-purple-600 text-white' : 'text-slate-400'
            }`}
          >
            Jornadas & Calendario
          </button>
          <button
            onClick={() => setActiveTab('squads')}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === 'squads' ? 'bg-purple-600 text-white' : 'text-slate-400'
            }`}
          >
            Plantillas 2026/27
          </button>
          <button
            onClick={() => setActiveTab('radar')}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === 'radar' ? 'bg-purple-600 text-white' : 'text-slate-400'
            }`}
          >
            Comparativa
          </button>
          <button
            onClick={() => setActiveTab('table')}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === 'table' ? 'bg-purple-600 text-white' : 'text-slate-400'
            }`}
          >
            Tabla & xG
          </button>
          <button
            onClick={() => setActiveTab('backtesting')}
            className={`px-3 py-1 rounded-md whitespace-nowrap ${
              activeTab === 'backtesting' ? 'bg-purple-600 text-white' : 'text-slate-400'
            }`}
          >
            Backtesting
          </button>
        </div>
      </div>
    </header>
  );
};
