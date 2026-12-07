/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { PREMIER_LEAGUE_TEAMS, Team, Fixture, UPCOMING_FIXTURES } from './data/premierLeagueData';
import { runMatchSimulation, SimulationParameters } from './utils/mlEngine';
import { Header, ActiveTab, OddsFormat } from './components/Header';
import { TeamSelector } from './components/TeamSelector';
import { ProbabilityGauges } from './components/ProbabilityGauges';
import { SquadAbsenceSelector } from './components/SquadAbsenceSelector';
import { ScoreMatrixHeatmap } from './components/ScoreMatrixHeatmap';
import { DerivativeMarkets } from './components/DerivativeMarkets';
import { SimulationControls } from './components/SimulationControls';
import { AiTacticalScout } from './components/AiTacticalScout';
import { FixturesList } from './components/FixturesList';
import { LeagueTable } from './components/LeagueTable';
import { TeamComparisonRadar } from './components/TeamComparisonRadar';
import { SquadsExplorer } from './components/SquadsExplorer';
import { ShareModal } from './components/ShareModal';
import { MetricsGlossaryModal } from './components/MetricsGlossaryModal';
import { BacktestingView } from './components/BacktestingView';
import { UpdateResultsModal } from './components/UpdateResultsModal';
import { loadSavedFixtures, saveFixturesToStorage, resetStoredFixtures, recomputeStandings } from './utils/matchResults';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('simulator');
  const [oddsFormat, setOddsFormat] = useState<OddsFormat>('percent');
  const [displayMode, setDisplayMode] = useState<'elo' | 'fuerza'>('elo');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isUpdateResultsOpen, setIsUpdateResultsOpen] = useState(false);

  // Fixtures with real-time match scores & results persistence
  const [fixtures, setFixtures] = useState<Fixture[]>(() => loadSavedFixtures());

  // Standings dynamically recomputed whenever match results change
  const teams = useMemo(() => recomputeStandings(PREMIER_LEAGUE_TEAMS, fixtures), [fixtures]);

  // Teams selection IDs (Default: Everton vs Chelsea - Partido inaugural Jornada 7)
  const [homeTeamId, setHomeTeamId] = useState<string>('everton');
  const [awayTeamId, setAwayTeamId] = useState<string>('chelsea');

  const homeTeam = useMemo(
    () => teams.find((t) => t.id === homeTeamId) || teams[0],
    [teams, homeTeamId]
  );
  const awayTeam = useMemo(
    () => teams.find((t) => t.id === awayTeamId) || teams[3],
    [teams, awayTeamId]
  );

  // Simulation Parameters
  const [parameters, setParameters] = useState<SimulationParameters>({
    homeAdvantageWeight: 1.24,
    recencyDecayFactor: 0.82,
    fatigueHome: 0,
    fatigueAway: 0,
    tacticalTempo: 'equilibrado',
    monteCarloIterations: 10000,
  });

  // Player Absence / Status Overrides
  const [homePlayerOverrides, setHomePlayerOverrides] = useState<Record<string, 'disponible' | 'duda' | 'baja'>>({});
  const [awayPlayerOverrides, setAwayPlayerOverrides] = useState<Record<string, 'disponible' | 'duda' | 'baja'>>({});

  // Reset player overrides when teams change
  const handleSelectHomeTeam = (team: Team) => {
    setHomeTeamId(team.id);
    setHomePlayerOverrides({});
    setParameters((prev) => ({ ...prev, homeAdvantageWeight: team.factorLocalia || 1.25 }));
  };

  const handleSelectAwayTeam = (team: Team) => {
    setAwayTeamId(team.id);
    setAwayPlayerOverrides({});
  };

  const handleSwapTeams = () => {
    const prevHomeId = homeTeamId;
    const prevAwayId = awayTeamId;
    setHomeTeamId(prevAwayId);
    setAwayTeamId(prevHomeId);
    setHomePlayerOverrides({});
    setAwayPlayerOverrides({});
    const newHome = teams.find((t) => t.id === prevAwayId) || teams[0];
    setParameters((prev) => ({ ...prev, homeAdvantageWeight: newHome.factorLocalia || 1.25 }));
  };

  const handleSelectFixture = (fixture: Fixture) => {
    const h = teams.find((t) => t.id === fixture.localId);
    const a = teams.find((t) => t.id === fixture.visitanteId);
    if (h && a) {
      setHomeTeamId(h.id);
      setAwayTeamId(a.id);
      setHomePlayerOverrides({});
      setAwayPlayerOverrides({});
      setParameters((prev) => ({ ...prev, homeAdvantageWeight: h.factorLocalia || 1.25 }));
      setActiveTab('simulator');
    }
  };

  const handleSelectTeamFromTable = (team: Team, asHome: boolean) => {
    if (asHome) {
      if (team.id === awayTeamId) {
        const other = teams.find((t) => t.id !== team.id) || teams[0];
        setAwayTeamId(other.id);
      }
      handleSelectHomeTeam(team);
    } else {
      if (team.id === homeTeamId) {
        const other = teams.find((t) => t.id !== team.id) || teams[1];
        setHomeTeamId(other.id);
      }
      handleSelectAwayTeam(team);
    }
    setActiveTab('simulator');
  };

  const handleSaveResults = (updatedFixtures: Fixture[]) => {
    setFixtures(updatedFixtures);
    saveFixturesToStorage(updatedFixtures);
    try {
      confetti({
        particleCount: 45,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#10b981', '#06b6d4', '#a855f7'],
      });
    } catch (e) {
      // ignore
    }
  };

  const handleResetResults = () => {
    const reset = resetStoredFixtures();
    setFixtures(reset);
  };

  // Toggle player status
  const handleToggleHomePlayer = (playerId: string, status: 'disponible' | 'duda' | 'baja') => {
    setHomePlayerOverrides((prev) => ({
      ...prev,
      [playerId]: status,
    }));
  };

  const handleToggleAwayPlayer = (playerId: string, status: 'disponible' | 'duda' | 'baja') => {
    setAwayPlayerOverrides((prev) => ({
      ...prev,
      [playerId]: status,
    }));
  };

  // Reset defaults
  const handleResetParameters = () => {
    setParameters({
      homeAdvantageWeight: homeTeam.factorLocalia || 1.25,
      recencyDecayFactor: 0.82,
      fatigueHome: 0,
      fatigueAway: 0,
      tacticalTempo: 'equilibrado',
      monteCarloIterations: 10000,
    });
  };

  // Run simulation manual trigger
  const handleRunSimulation = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#38bdf8', '#a855f7', '#f43f5e'],
        });
      } catch (e) {
        // ignore if canvas unavailable
      }
    }, 400);
  };

  // Real-time calculation of prediction results
  const prediction = useMemo(() => {
    return runMatchSimulation(
      homeTeam,
      awayTeam,
      parameters,
      homePlayerOverrides,
      awayPlayerOverrides
    );
  }, [homeTeam, awayTeam, parameters, homePlayerOverrides, awayPlayerOverrides]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-purple-500 selection:text-white">
      {/* Top Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        oddsFormat={oddsFormat}
        setOddsFormat={setOddsFormat}
        onOpenQuickShare={() => setIsShareOpen(true)}
        onOpenGlossary={() => setIsGlossaryOpen(true)}
        displayMode={displayMode}
        setDisplayMode={setDisplayMode}
        onOpenUpdateResults={() => setIsUpdateResultsOpen(true)}
        playedMatchesCount={fixtures.filter((f) => f.jugado).length}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* TAB 1: MATCH PREDICTOR & SIMULATOR */}
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            {/* Team Picker Bar */}
            <TeamSelector
              teams={teams}
              homeTeam={homeTeam}
              awayTeam={awayTeam}
              onSelectHomeTeam={handleSelectHomeTeam}
              onSelectAwayTeam={handleSelectAwayTeam}
              onSwapTeams={handleSwapTeams}
              onSelectFixture={handleSelectFixture}
              displayMode={displayMode}
              onOpenGlossary={() => setIsGlossaryOpen(true)}
            />

            {/* Main Probability Gauges & Key Decision Drivers */}
            <ProbabilityGauges
              prediction={prediction}
              homeTeam={homeTeam}
              awayTeam={awayTeam}
              oddsFormat={oddsFormat}
              onRunSimulation={handleRunSimulation}
              isSimulating={isSimulating}
            />

            {/* Interactive Squad Impact & Absence Manager */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SquadAbsenceSelector
                team={homeTeam}
                isHome={true}
                playerOverrides={homePlayerOverrides}
                onTogglePlayerStatus={handleToggleHomePlayer}
                onResetSquad={() => setHomePlayerOverrides({})}
                attackPenalty={prediction.lineupImpact.homeAttackPenalty}
                defensePenalty={prediction.lineupImpact.homeDefensePenalty}
                activeReplacements={prediction.lineupImpact.homeReplacements}
                depthScore={prediction.lineupImpact.homeDepthScore}
                onOpenSquadsTab={() => setActiveTab('squads')}
              />
              <SquadAbsenceSelector
                team={awayTeam}
                isHome={false}
                playerOverrides={awayPlayerOverrides}
                onTogglePlayerStatus={handleToggleAwayPlayer}
                onResetSquad={() => setAwayPlayerOverrides({})}
                attackPenalty={prediction.lineupImpact.awayAttackPenalty}
                defensePenalty={prediction.lineupImpact.awayDefensePenalty}
                activeReplacements={prediction.lineupImpact.awayReplacements}
                depthScore={prediction.lineupImpact.awayDepthScore}
                onOpenSquadsTab={() => setActiveTab('squads')}
              />
            </div>

            {/* Poisson Score Matrix Heatmap */}
            <ScoreMatrixHeatmap
              scoreGrid={prediction.scoreGrid}
              mostProbableScores={prediction.mostProbableScores}
              homeTeam={homeTeam}
              awayTeam={awayTeam}
            />

            {/* Derivative Markets: Over/Under, BTTS & Double Chance */}
            <DerivativeMarkets
              prediction={prediction}
              homeTeam={homeTeam}
              awayTeam={awayTeam}
            />

            {/* AI Tactical Scout (Gemini 3.8 Flash Assistant) */}
            <AiTacticalScout
              homeTeam={homeTeam}
              awayTeam={awayTeam}
              prediction={prediction}
              parameters={parameters}
              homePlayerOverrides={homePlayerOverrides}
              awayPlayerOverrides={awayPlayerOverrides}
            />

            {/* Simulation Hyperparameters Lab */}
            <SimulationControls
              parameters={parameters}
              onChangeParameters={setParameters}
              onResetDefaults={handleResetParameters}
            />
          </div>
        )}

        {/* TAB 2: FIXTURES OVERVIEW */}
        {activeTab === 'fixtures' && (
          <FixturesList
            teams={teams}
            fixtures={fixtures}
            onSelectFixture={handleSelectFixture}
            currentHomeId={homeTeam.id}
            currentAwayId={awayTeam.id}
            displayMode={displayMode}
            onOpenUpdateResults={() => setIsUpdateResultsOpen(true)}
          />
        )}

        {/* TAB 3: SQUADS EXPLORER (SPORTBALL 2026/27) */}
        {activeTab === 'squads' && (
          <SquadsExplorer
            teams={teams}
            selectedTeamId={homeTeam.id}
            onSelectTeamForSimulation={(team, asHome) => {
              if (asHome) {
                handleSelectHomeTeam(team);
              } else {
                handleSelectAwayTeam(team);
              }
              setActiveTab('simulator');
            }}
            displayMode={displayMode}
            playerOverrides={homePlayerOverrides}
            onTogglePlayerStatus={(id, status) => {
              if (homeTeam.plantilla.some((p) => p.id === id)) {
                handleToggleHomePlayer(id, status);
              } else if (awayTeam.plantilla.some((p) => p.id === id)) {
                handleToggleAwayPlayer(id, status);
              }
            }}
          />
        )}

        {/* TAB 4: TACTICAL RADAR COMPARISON */}
        {activeTab === 'radar' && (
          <TeamComparisonRadar
            homeTeam={homeTeam}
            awayTeam={awayTeam}
            displayMode={displayMode}
          />
        )}

        {/* TAB 5: LEAGUE STANDINGS & FORM GUIDE */}
        {activeTab === 'table' && (
          <LeagueTable
            teams={teams}
            onSelectTeamForAnalysis={handleSelectTeamFromTable}
            displayMode={displayMode}
            onOpenGlossary={() => setIsGlossaryOpen(true)}
            onOpenUpdateResults={() => setIsUpdateResultsOpen(true)}
          />
        )}

        {/* TAB 6: BACKTESTING & MODEL CALIBRATION AUDIT */}
        {activeTab === 'backtesting' && (
          <BacktestingView
            onSelectTeamsForSimulation={(h, a) => {
              handleSelectHomeTeam(h);
              handleSelectAwayTeam(a);
              setActiveTab('simulator');
            }}
            onOpenGlossary={() => setIsGlossaryOpen(true)}
          />
        )}
      </main>

      {/* Decision Support Export Modal */}
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        homeTeam={homeTeam}
        awayTeam={awayTeam}
        prediction={prediction}
      />

      {/* Real-time Match Scores & Standings Update Modal */}
      <UpdateResultsModal
        isOpen={isUpdateResultsOpen}
        onClose={() => setIsUpdateResultsOpen(false)}
        fixtures={fixtures}
        teams={teams}
        onSaveResults={handleSaveResults}
        onResetResults={handleResetResults}
      />

      {/* Metrics Glossary Educational Modal */}
      <MetricsGlossaryModal
        isOpen={isGlossaryOpen}
        onClose={() => setIsGlossaryOpen(false)}
        displayMode={displayMode}
        onToggleDisplayMode={setDisplayMode}
      />

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-300">PremPredict ML Match Engine</span>
            <span>&middot;</span>
            <span>Premier League 2026/27</span>
          </div>
          <div className="flex items-center space-x-3 text-[11px]">
            <span>Modelos: Bivariada Poisson Dixon-Coles</span>
            <span>&middot;</span>
            <span>Decaimiento Exponencial &gamma; = 0.82</span>
            <span>&middot;</span>
            <span>Monte Carlo 10,000 Simulaciones</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
