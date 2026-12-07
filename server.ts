import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Endpoint: AI Tactical Match Breakdown (Assistant Manager / Quantitative Analyst)
app.post('/api/ai-scout', async (req: Request, res: Response) => {
  try {
    const {
      homeTeam,
      awayTeam,
      probabilities,
      expectedGoals,
      mostProbableScores,
      lineupNotes,
      parameters,
    } = req.body;

    if (!homeTeam || !awayTeam) {
      return res.status(400).json({ error: 'homeTeam and awayTeam are required' });
    }

    // Check if API key is present
    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        source: 'algorithmic_fallback',
        analysis: generateAlgorithmicScout(homeTeam, awayTeam, probabilities, expectedGoals, lineupNotes),
      });
    }

    const prompt = `
Actúa como el Analista Cuantitativo y Asistente Táctico Jefe de un equipo de la Premier League.
Analiza el siguiente enfrentamiento con base en los resultados del modelo de Machine Learning (Simulación Monte Carlo 10,000 iteraciones + Bivariada Poisson Dixon-Coles):

LOCAL: ${homeTeam.nombre} (${homeTeam.estadio})
- Rating Elo: ${homeTeam.ratingElo} | xG Generado: ${homeTeam.xGPromedio} | xGA Concedido: ${homeTeam.xGAPromedio}
- Probabilidad de Victoria Local: ${probabilities.homeWinProb}%
- Goles Esperados (λ Local): ${expectedGoals.home}

VISITANTE: ${awayTeam.nombre}
- Rating Elo: ${awayTeam.ratingElo} | xG Generado: ${awayTeam.xGPromedio} | xGA Concedido: ${awayTeam.xGAPromedio}
- Probabilidad de Victoria Visitante: ${probabilities.awayWinProb}%
- Goles Esperados (μ Visitante): ${expectedGoals.away}

PROBABILIDAD EMPATE: ${probabilities.drawProb}%
MARCADORES MÁS PROBABLES: ${mostProbableScores?.map((s: any) => `${s.homeGoals}-${s.awayGoals} (${s.probability.toFixed(1)}%)`).join(', ')}

NOTAS DE PLANTILLA Y AUSENCIAS:
${lineupNotes || 'Ambos equipos sin bajas críticas adicionales.'}

PARÁMETROS DE SIMULACIÓN:
- Factor de localía aplicado: ${parameters?.homeAdvantageWeight || 1.25}x
- Tempo táctico: ${parameters?.tacticalTempo || 'equilibrado'}

Entrega un informe conciso, directo y de alto rigor táctico estructurado en 4 secciones en Markdown:
1. 🎯 **Veredicto y Dinámica Esperada**: Qué nos dicen las probabilidades matemáticas y el choque de estilos tácticos.
2. ⚔️ **Duelo Táctico Clave**: Dónde se romperá el partido (ej. presión alta vs salida limpia, balones parados o bandas).
3. ⚠️ **Factor de Riesgo o Desvío**: Qué contingencia (fatiga, bajas reportadas, gol tempranero) alteraría este pronóstico.
4. 📊 **Conclusión de Decisión**: La recomendación probabilística más sólida (ej. Victoria Directa, Doble Oportunidad, Over/Under o Ambos Marcan).
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    const analysisText = response.text || 'Análisis táctico completado con base en parámetros estocásticos.';

    return res.json({
      source: 'gemini-3.8-flash',
      analysis: analysisText,
    });
  } catch (error: any) {
    console.error('Error generating AI scout breakdown:', error);
    // Graceful fallback to algorithmic breakdown
    const { homeTeam, awayTeam, probabilities, expectedGoals, lineupNotes } = req.body;
    return res.json({
      source: 'algorithmic_fallback',
      analysis: generateAlgorithmicScout(homeTeam, awayTeam, probabilities, expectedGoals, lineupNotes),
      warning: 'Generado con motor heurístico local.',
    });
  }
});

// Algorithmic fall-back generator if key is missing or quota reached
function generateAlgorithmicScout(
  homeTeam: any,
  awayTeam: any,
  probabilities: any,
  expectedGoals: any,
  lineupNotes?: string
): string {
  const favorite =
    probabilities.homeWinProb > probabilities.awayWinProb + 10
      ? homeTeam.nombre
      : probabilities.awayWinProb > probabilities.homeWinProb + 10
      ? awayTeam.nombre
      : 'choque sumamente cerrado';

  return `### 🎯 Veredicto y Dinámica Esperada
El modelo estocástico de Poisson y simulación de 10,000 iteraciones otorga la ventaja a **${favorite}** (${probabilities.homeWinProb}% Local | ${probabilities.drawProb}% Empate | ${probabilities.awayWinProb}% Visitante). La proyección de goles esperados (${expectedGoals.home} vs ${expectedGoals.away}) indica una cadencia donde el control del mediocampo y la efectividad en transiciones dictarán el ritmo en ${homeTeam.estadio}.

### ⚔️ Duelo Táctico Clave
- **Bloque defensivo vs Salida rápida**: ${homeTeam.nombreCorto} buscará capitalizar su diferencial de posesión (${homeTeam.posesionPromedio}%), mientras ${awayTeam.nombreCorto} esperará espacios a la espalda de los laterales.
- **Eficiencia xG**: El diferencial de creación ofensiva (${homeTeam.xGPromedio} frente a ${awayTeam.xGPromedio}) favorece al bando con mayor volumen de remates al arco.

### ⚠️ Factor de Riesgo
${lineupNotes ? `Las modificaciones de plantilla (${lineupNotes}) castigan la fluidez táctica habitual.` : 'Cualquier tarjeta temprana o desajuste a balón parado puede desviar la distribución normal de Poisson.'}

### 📊 Conclusión de Decisión
${probabilities.homeWinProb > 55 ? `Recomendación de alta probabilidad: Victoria directa de ${homeTeam.nombreCorto} con cuota implícita de valor.` : probabilities.drawProb > 28 ? 'Recomendación de valor: Doble oportunidad o mercado de goles moderado (Menos de 3.5).' : `Recomendación balanceada: Hándicap asiático o Ambos Marcan según volumen de xG proyectado.`}`;
}

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, port: PORT, host: '0.0.0.0' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Premier League Prediction Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
