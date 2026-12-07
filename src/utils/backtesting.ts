import { PREMIER_LEAGUE_TEAMS, Team } from '../data/premierLeagueData';
import { runMatchSimulation, PredictionResult } from './mlEngine';

export interface BacktestedMatch {
  id: string;
  jornada: number;
  fecha: string;
  localId: string;
  localNombre: string;
  localCodigo: string;
  visitanteId: string;
  visitanteNombre: string;
  visitanteCodigo: string;
  golesLocal: number;
  golesVisitante: number;
  resultadoReal: '1' | 'X' | '2';
  totalGoles: number;
  ambosMarcan: boolean;
  over25: boolean;
  prediccion: {
    probLocal: number; // %
    probEmpate: number; // %
    probVisitante: number; // %
    lambdaHome: number;
    muAway: number;
    resultadoPredicho: '1' | 'X' | '2';
    probOver25: number;
    probBTTS: number;
  };
  acierto1X2: boolean;
  aciertoOver25: boolean;
  aciertoBTTS: boolean;
  brierScore: number;
  logLoss: number;
}

export interface CalibrationBin {
  rango: string;
  prediccionesTotales: number;
  probabilidadMedia: number; // %
  frecuenciaObservada: number; // %
}

export interface BacktestingSummary {
  partidosEvaluados: number;
  aciertos1X2: number;
  porcentajeAcierto1X2: number;
  aciertosOver25: number;
  porcentajeOver25: number;
  aciertosBTTS: number;
  porcentajeBTTS: number;
  brierScorePromedio: number;
  logLossPromedio: number;
  calibracionBins: CalibrationBin[];
  partidos: BacktestedMatch[];
}

/**
 * Extracts all played matches from ultimosPartidos and evaluates model accuracy
 */
export function runHistoricalBacktesting(): BacktestingSummary {
  const matchesMap = new Map<string, BacktestedMatch>();
  const teamsById = new Map<string, Team>();

  for (const team of PREMIER_LEAGUE_TEAMS) {
    teamsById.set(team.id, team);
  }

  // Iterate over all teams and their past matches
  for (const team of PREMIER_LEAGUE_TEAMS) {
    for (let i = 0; i < team.ultimosPartidos.length; i++) {
      const match = team.ultimosPartidos[i];
      if (!match.esLocal) continue; // Only process from perspective of home team to avoid duplicates

      const homeTeam = team;
      const awayTeam = teamsById.get(match.rivalId);
      if (!awayTeam) continue;

      const key = `${match.fecha}-${homeTeam.id}-${awayTeam.id}`;
      if (matchesMap.has(key)) continue;

      // Approximate jornada based on date or index (matches in ultimosPartidos are 5 recent matchdays)
      const jornadaIndex = Math.max(1, 6 - i);

      // Run Dixon-Coles simulation with baseline parameters
      const pred = runMatchSimulation(homeTeam, awayTeam, {
        homeAdvantageWeight: homeTeam.factorLocalia || 1.25,
        recencyDecayFactor: 0.82,
        fatigueHome: 0,
        fatigueAway: 0,
        tacticalTempo: 'equilibrado',
        monteCarloIterations: 5000,
      });

      const gh = match.golesFavor;
      const ga = match.golesContra;
      const resReal: '1' | 'X' | '2' = gh > ga ? '1' : gh === ga ? 'X' : '2';

      // Predicted outcome: sign with highest probability
      let resPred: '1' | 'X' | '2' = '1';
      const maxP = Math.max(pred.homeWinProb, pred.drawProb, pred.awayWinProb);
      if (maxP === pred.drawProb) resPred = 'X';
      else if (maxP === pred.awayWinProb) resPred = '2';

      const acierto1X2 = resPred === resReal;

      // Multi-class Brier score: (p1 - y1)^2 + (pX - yX)^2 + (p2 - y2)^2
      const y1 = resReal === '1' ? 1 : 0;
      const yX = resReal === 'X' ? 1 : 0;
      const y2 = resReal === '2' ? 1 : 0;
      const p1 = pred.homeWinProb / 100;
      const pX = pred.drawProb / 100;
      const p2 = pred.awayWinProb / 100;

      const bs = Math.pow(p1 - y1, 2) + Math.pow(pX - yX, 2) + Math.pow(p2 - y2, 2);

      // Multi-class Log Loss (clamped between 0.01 and 0.99 for numerical stability)
      const pActual = resReal === '1' ? Math.max(0.01, p1) : resReal === 'X' ? Math.max(0.01, pX) : Math.max(0.01, p2);
      const ll = -Math.log(pActual);

      const totalGoles = gh + ga;
      const over25Real = totalGoles > 2.5;
      const bttsReal = gh > 0 && ga > 0;

      const aciertoOver25 = (pred.overUnder.over25 >= 50 && over25Real) || (pred.overUnder.over25 < 50 && !over25Real);
      const aciertoBTTS = (pred.bothTeamsToScore.yes >= 50 && bttsReal) || (pred.bothTeamsToScore.yes < 50 && !bttsReal);

      matchesMap.set(key, {
        id: key,
        jornada: jornadaIndex,
        fecha: match.fecha,
        localId: homeTeam.id,
        localNombre: homeTeam.nombre,
        localCodigo: homeTeam.codigo,
        visitanteId: awayTeam.id,
        visitanteNombre: awayTeam.nombre,
        visitanteCodigo: awayTeam.codigo,
        golesLocal: gh,
        golesVisitante: ga,
        resultadoReal: resReal,
        totalGoles,
        ambosMarcan: bttsReal,
        over25: over25Real,
        prediccion: {
          probLocal: pred.homeWinProb,
          probEmpate: pred.drawProb,
          probVisitante: pred.awayWinProb,
          lambdaHome: pred.expectedGoalsHome,
          muAway: pred.expectedGoalsAway,
          resultadoPredicho: resPred,
          probOver25: pred.overUnder.over25,
          probBTTS: pred.bothTeamsToScore.yes,
        },
        acierto1X2,
        aciertoOver25,
        aciertoBTTS,
        brierScore: Number(bs.toFixed(4)),
        logLoss: Number(ll.toFixed(4)),
      });
    }
  }

  const matchesList = Array.from(matchesMap.values()).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const total = matchesList.length;

  const aciertos1X2 = matchesList.filter((m) => m.acierto1X2).length;
  const aciertosOver25 = matchesList.filter((m) => m.aciertoOver25).length;
  const aciertosBTTS = matchesList.filter((m) => m.aciertoBTTS).length;

  const sumBS = matchesList.reduce((acc, m) => acc + m.brierScore, 0);
  const sumLL = matchesList.reduce((acc, m) => acc + m.logLoss, 0);

  // Compute 4 probability calibration bins for high confidence vs actual
  const binsConfig = [
    { label: '30% - 45% (Baja)', min: 30, max: 45 },
    { label: '45% - 55% (Media)', min: 45, max: 55 },
    { label: '55% - 65% (Favorable)', min: 55, max: 65 },
    { label: '65%+ (Alta Certeza)', min: 65, max: 100 },
  ];

  const calibracionBins: CalibrationBin[] = binsConfig.map((bin) => {
    // Select predictions where the highest predicted probability falls in this bin
    const matchesInBin = matchesList.filter((m) => {
      const highestProb = Math.max(m.prediccion.probLocal, m.prediccion.probEmpate, m.prediccion.probVisitante);
      return highestProb >= bin.min && highestProb < bin.max;
    });

    if (matchesInBin.length === 0) {
      return {
        rango: bin.label,
        prediccionesTotales: 0,
        probabilidadMedia: (bin.min + bin.max) / 2,
        frecuenciaObservada: 0,
      };
    }

    const avgProb =
      matchesInBin.reduce((acc, m) => {
        return acc + Math.max(m.prediccion.probLocal, m.prediccion.probEmpate, m.prediccion.probVisitante);
      }, 0) / matchesInBin.length;

    const actualHits = matchesInBin.filter((m) => m.acierto1X2).length;
    const observedFreq = (actualHits / matchesInBin.length) * 100;

    return {
      rango: bin.label,
      prediccionesTotales: matchesInBin.length,
      probabilidadMedia: Math.round(avgProb * 10) / 10,
      frecuenciaObservada: Math.round(observedFreq * 10) / 10,
    };
  });

  return {
    partidosEvaluados: total,
    aciertos1X2,
    porcentajeAcierto1X2: total > 0 ? Math.round((aciertos1X2 / total) * 1000) / 10 : 0,
    aciertosOver25,
    porcentajeOver25: total > 0 ? Math.round((aciertosOver25 / total) * 1000) / 10 : 0,
    aciertosBTTS,
    porcentajeBTTS: total > 0 ? Math.round((aciertosBTTS / total) * 1000) / 10 : 0,
    brierScorePromedio: total > 0 ? Number((sumBS / total).toFixed(3)) : 0,
    logLossPromedio: total > 0 ? Number((sumLL / total).toFixed(3)) : 0,
    calibracionBins,
    partidos: matchesList,
  };
}
