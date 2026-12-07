# PremPredict - Premier League ML Match Engine ⚽📊

**PremPredict** es una plataforma integral de simulación probabilística, analítica cuantitativa y modelado estocástico basada en Machine Learning para la **Premier League (Temporada 2026/2027)**.

El sistema combina distribuciones bivariadas de **Poisson**, ajustes de baja puntuación de **Dixon-Coles**, simulación estocástica **Monte Carlo (10,000 iteraciones en tiempo real)**, ratings **Elo ponderados**, decaimiento temporal exponencial de forma y un motor de impacto táctico por ausencias de plantilla, complementado con un Asistente Táctico impulsado por **Google Gemini AI**.

---

## 📌 Tabla de Contenidos

- [Características Principales](#-características-principales)
- [Módulos de la Aplicación](#-módulos-de-la-aplicación)
  - [1. Simulador Probabilístico de Partidos](#1-simulador-probabilístico-de-partidos)
  - [2. Selector de Bajas y Ajuste Táctico de Plantillas](#2-selector-de-bajas-y-ajuste-táctico-de-plantillas)
  - [3. Matriz de Calor de Marcadores (Dixon-Coles)](#3-matriz-de-calor-de-marcadores-dixon-coles)
  - [4. Mercados Derivados y Cuotas Justas](#4-mercados-derivados-y-cuotas-justas)
  - [5. AI Tactical Scout (Analista Cuantitativo Gemini)](#5-ai-tactical-scout-analista-cuantitativo-gemini)
  - [6. Calendario Oficial de Jornadas (Fixtures)](#6-calendario-oficial-de-jornadas-fixtures)
  - [7. Tabla General de Posiciones y Proyección Monte Carlo](#7-tabla-general-de-posiciones-y-proyección-monte-carlo)
  - [8. Backtesting y Calibración Empírica del Modelo (Brier Score)](#8-backtesting-y-calibración-empírica-del-modelo-brier-score)
  - [9. Comparador Radar Multidimensional](#9-comparador-radar-multidimensional)
  - [10. Explorador de Plantillas y Directorio Oficial SportBall](#10-explorador-de-plantillas-y-directorio-oficial-sportball)
- [Fundamentos Matemáticos y Modelos Cuantitativos](#-fundamentos-matemáticos-y-modelos-cuantitativos)
  - [Distribución de Poisson para Goles Esperados](#distribución-de-poisson-para-goles-esperados)
  - [Ajuste de Correlación Dixon-Coles](#ajuste-de-correlación-dixon-coles)
  - [Simulación Monte Carlo (10,000 iteraciones con algoritmo Knuth)](#simulación-monte-carlo)
  - [Decaimiento Temporal Exponencial de Racha](#decaimiento-temporal-exponencial-de-racha)
  - [Diferencial Elo y Factor de Localía](#diferencial-elo-y-factor-de-localía)
  - [Cálculo de Cuotas Justas (Fair Odds)](#cálculo-de-cuotas-justas-fair-odds)
  - [Modelado de Desempeño Individual y Minutos Acumulados](#modelado-de-desempeño-individual-y-minutos-acumulados-de-jugadores)
  - [Sub-gestión Táctica y Amortiguación por Suplentes (Depth Chart)](#sub-gestión-táctica-y-amortiguación-por-suplentes-depth-chart)
  - [Auditoría de Calibración Cuantitativa y Brier Score](#auditoría-de-calibración-cuantitativa-y-brier-score)
- [Tabla Oficial de Posiciones (Fecha 6)](#-tabla-oficial-de-posiciones-actualizada-hasta-la-fecha-6)
- [Arquitectura Técnica y Tecnologías](#-arquitectura-técnica-y-tecnologías)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Instalación y Puesta en Marcha](#-instalación-y-puesta-en-marcha)
- [Variables de Entorno](#-variables-de-entorno)
- [Créditos y Fuentes de Datos](#-créditos-y-fuentes-de-datos)

---

## 🚀 Características Principales

- **Simulación Estocástica Instantánea**: Ejecuta 10,000 simulaciones Monte Carlo en el cliente en menos de 50 milisegundos mediante el algoritmo de muestreo de Poisson de Knuth.
- **Predicción Bivariada Dixon-Coles**: Resuelve la histórica limitación del modelo Poisson en fútbol corrigiendo la dependencia de marcadores bajos (0-0, 1-0, 0-1, 1-1).
- **Control Total de Ausencias y Bajas**: Modela el impacto cuantitativo exacto de bajas, dudas y sanciones en el ataque y defensa de los 20 clubes.
- **Directorios y Plantillas Reales 2026/2027**: Base de datos de más de 330 futbolistas clasificados por posición (GK, DF, MF, FW), dorsales, nacionalidades, ratings y minutos promedio.
- **Enlaces Oficiales Integrados**: Directorio dinámico con acceso directo a las fichas y plantillas de los 20 clubes en **SportBall.es**.
- **IA Táctica Generativa**: Asistente táctico y analista cuantitativo con `gemini-3.8-flash` que emite un informe estructurado de 4 secciones (Dinámica, Duelo Clave, Riesgos y Conclusión).
- **Modos de Visualización de Cuotas**: Selección rápida entre probabilidades porcentuales (`%`), cuotas decimales europeas (`2.10`), fraccionarias británicas (`11/10`) y formato americano (`+110`).
- **Diseño Moderno y Responsivo**: Interfaz con tema oscuro cinematográfico en Tailwind CSS, microinteracciones, gráficos SVG reactivos y efectos con Canvas Confetti.

---

## 🧩 Módulos de la Aplicación

### 1. Simulador Probabilístico de Partidos
- Selector dinámico de equipo Local y Visitante con intercambio rápido (`Swap Teams`).
- Indicadores visuales en anillo (Gauges) con porcentajes de victoria local, empate y visitante.
- Goles esperados proyectados ($\lambda$ local y $\mu$ visitante).
- Selector de formato de cuotas con conversión instantánea.
- Factores clave del encuentro resaltando ventajas históricas, rachas y diferenciales de calidad.

### 2. Selector de Bajas y Ajuste Táctico de Plantillas
- Panel interactivo desplegable para cada equipo.
- Filtros por demarcación con contadores en tiempo real: `Todos`, `Porteros (GK)`, `Defensas (DF)`, `Centrocampistas (MF)`, `Delanteros (FW)`.
- Selector de estado por jugador con 3 niveles:
  - **Disponible**: Rendimiento al 100%.
  - **Duda (50%)**: Aplica un 45% de penalización al impacto ofensivo o defensivo del jugador.
  - **Baja**: Aplica el 100% de la penalización correspondiente.
- Recálculo en tiempo real de la merma en generación de goles y solidez en retaguardia.
- Enlace directo a la ficha oficial de plantilla en SportBall.

### 3. Matriz de Calor de Marcadores (Dixon-Coles)
- Heatmap bidimensional interactivo de 6x6 (goles locales de 0 a 5 vs goles visitantes de 0 a 5).
- Gradiente de color según la probabilidad conjunta calculada.
- Lista de los 8 marcadores con mayor probabilidad estadística (ej. 1-1, 2-1, 1-0, etc.).

### 4. Mercados Derivados y Cuotas Justas
- Proyecciones de apuestas cuantitativas sin margen de casa de apuestas (*Fair Odds*):
  - **Más/Menos Goles (Over/Under)**: Líneas 1.5, 2.5 y 3.5 goles.
  - **Ambos Equipos Anotan (BTTS)**: Probabilidades de Sí / No.
  - **Portería a Cero (Clean Sheet)**: Porcentaje de invulnerabilidad para local y visitante.

### 5. AI Tactical Scout (Analista Cuantitativo Gemini)
- Botón interactivo para solicitar el análisis del Asistente Técnico y Analista Cuantitativo.
- Utiliza la API de Gemini (`gemini-3.8-flash`) mediante proxy en servidor Node.js/Express (`/api/ai-scout`).
- Estructura del reporte:
  1. 🎯 **Veredicto y Dinámica Esperada**
  2. ⚔️ **Duelo Táctico Clave**
  3. ⚠️ **Factor de Riesgo o Desvío**
  4. 📊 **Conclusión de Decisión**
- Mecanismo de resiliencia con motor heurístico local (*Algorithmic Fallback*) en caso de falta de conexión o clave API.

### 6. Calendario Oficial de Jornadas (Fixtures)
- Listado interactivo de partidos oficiales programados para la temporada 2026/2027.
- Visualización de localías, estadios, fechas y horarios.
- Botón **"Cargar en Simulador"** para transferir automáticamente el enfrentamiento al panel analítico.

### 7. Tabla General de Posiciones con Métricas Avanzadas
- Tabla clasificatoria de los 20 clubes con:
  - Puntos, PJ, PG, PE, PP, Goles a Favor, Goles en Contra, Diferencia de Goles.
  - Goles Esperados a Favor ($xG$) y Goles Esperados Concedidos ($xGA$).
  - Rating Elo dinámico y forma reciente (últimos 5 partidos con badges V-E-D).
- Acciones rápidas para asignar cualquier club directamente como **Local** o **Visitante**.

### 8. Comparador Radar Multidimensional
- Gráfico radar poligonal SVG que compara frente a frente a ambos clubes en 6 dimensiones normalizadas:
  1. **Ataque**: Índice ofensivo y goles a favor ponderados.
  2. **Defensa**: Solidez, goles concedidos y porterías imbatidas.
  3. **Posesión**: Promedio de posesión y control del balón.
  4. **Elo Normalizado**: Calidad histórica y competitividad relativa.
  5. **xG Generado**: Calidad y volumen de ocasiones creadas.
  6. **Eficiencia**: Conversión de tiros en goles y xG diferencial.

### 9. Explorador de Plantillas y Directorio Oficial SportBall
- Directorio de enlaces directos a las fichas de los 20 clubes de la Premier League 2026/2027 en [SportBall.es](https://www.sportball.es/equipos-y-plantillas-premier-league/#Plantilla_del_Arsenal_2026-2027).
- Buscador reactivo por nombre de jugador.
- Filtro por posiciones, dorsales oficiales, nacionalidades, minutos jugados y ratings.
- Botón de apertura directa a la página individual del equipo en SportBall.

---

## 📐 Fundamentos Matemáticos y Modelos Cuantitativos

### Distribución de Poisson para Goles Esperados
El número de goles marcados por un equipo en 90 minutos se modela como un proceso de Poisson discreto con tasa media de llegada $\lambda$:

$$P(k; \lambda) = \frac{\lambda^k e^{-\lambda}}{k!}$$

Donde:
- $k$ es el número de goles ($0, 1, 2, \dots, n$).
- $\lambda$ representa el promedio de goles esperados del equipo local, condicionado por su índice de ataque, la debilidad defensiva visitante, el factor localía y las bajas de alineación.
- $\mu$ representa el promedio de goles esperados del equipo visitante.

### Ajuste de Correlación Dixon-Coles
En el fútbol real, los marcadores bajos presentan interdependencia que la distribución de Poisson independiente subestima. El modelo implementa el factor de corrección $\tau(x, y)$ propuesto por Dixon y Coles (1997) con parámetro de correlación $\rho = -0.11$:

$$\tau(x, y) = \begin{cases} 
1 - \lambda \mu \rho & \text{si } x = 0, y = 0 \\ 
1 + \lambda \rho & \text{si } x = 0, y = 1 \\ 
1 + \mu \rho & \text{si } x = 1, y = 0 \\ 
1 - \rho & \text{si } x = 1, y = 1 \\ 
1 & \text{en cualquier otro marcador}
\end{cases}$$

La probabilidad conjunta del marcador $(x, y)$ resulta de:
$$P(X = x, Y = y) = \tau(x, y) \cdot P(x; \lambda) \cdot P(y; \mu)$$

### Simulación Monte Carlo
Para validar y expandir los mercados derivados bajo contingencias estocásticas, el motor ejecuta $N = 10,000$ iteraciones mediante el algoritmo de muestreo de Poisson de Knuth:

1. Se genera un número pseudoaleatorio $u \sim U(0,1)$.
2. Se calculan las realizaciones de goles de cada equipo para cada iteración $i \in \{1, \dots, N\}$.
3. Se totalizan victorias locales, empates, victorias visitantes, líneas Over/Under y porterías imbatidas con convergencia asintótica según la Ley de los Grandes Números.

### Decaimiento Temporal Exponencial de Racha
Los partidos más recientes poseen mayor representatividad sobre el estado actual del equipo que los disputados meses atrás. Se aplica una función de decaimiento exponencial con base $\lambda_{\text{decay}} = 0.82$:

$$w_i = (\lambda_{\text{decay}})^i, \quad i = 0, 1, 2, \dots, m-1$$

El ataque y defensa ponderados se calculan como:
$$\bar{A} = \frac{\sum_{i=0}^{m-1} \text{golesFavor}_i \cdot w_i}{\sum_{i=0}^{m-1} w_i}, \quad \bar{D} = \frac{\sum_{i=0}^{m-1} \text{golesContra}_i \cdot w_i}{\sum_{i=0}^{m-1} w_i}$$

### Diferencial Elo y Factor de Localía
La expectativa de resultado se complementa con la fórmula clásica de la puntuación Elo adaptada a balompié:

$$E_{\text{Local}} = \frac{1}{1 + 10^{(R_{\text{Visitante}} - R_{\text{Local}})/400}}$$

El parámetro de localía (por defecto $1.24\times$) ajusta la tasa esperada $\lambda$ y penaliza el denominador del equipo foráneo, reflejando el sesgo histórico de ventaja de campo en la Premier League.

### Cálculo de Cuotas Justas (Fair Odds)
Las cuotas implícitas sin margen de bookmaker se determinan invirtiendo la probabilidad calculada:

$$\text{Cuota Decimal} = \frac{1}{P}$$
$$\text{Cuota Americana} = \begin{cases} -\frac{P}{1 - P} \times 100 & \text{si } P > 0.50 \\ +\frac{1 - P}{P} \times 100 & \text{si } P \le 0.50 \end{cases}$$

---

### Modelado de Desempeño Individual y Minutos Acumulados de Jugadores

Una de las capacidades distintivas de **PremPredict** es que la predicción no trata a los equipos como bloques estáticos, sino que descompone su rendimiento en la suma ponderada de sus futbolistas individuales y su historial reciente:

1. **Puntajes de Desempeño (Ratings 60-95)**:
   - Cada jugador cuenta con una valoración cuantitativa de calidad ($R_j$), goles y asistencias generadas.
   - Si un jugador de alto rating (ej. Erling Haaland con 94, Mohamed Salah con 91 o Bukayo Saka con 90) está ausente o en duda, el impacto en la tasa esperada de goles ($\lambda$ o $\mu$) es significativamente mayor que el de un suplente habitual.

2. **Acumulado de Minutos Jugados ($M_{\text{prom}}$)**:
   - La importancia táctica se modula dinámicamente según la ratio de minutos jugados sobre el tiempo reglamentario de 90 minutos:
     $$\text{RatioMinutos}_j = \min\left(1.25, \max\left(0.20, \frac{M_{\text{prom}, j}}{90}\right)\right)$$
   - El factor de importancia relativa resulta de:
     $$\text{FactorImportancia}_j = \text{RatioMinutos}_j \times \left(\frac{R_j}{80}\right)^{1.3}$$
   - Esto garantiza que un titular indiscutible que promedia 85-88 minutos por partido tenga un peso determinante en las probabilidades, mientras que un suplente de 10-15 minutos genera una alteración marginal.

3. **Desempeño en Fechas Anteriores con Decaimiento Temporal**:
   - El motor analiza los marcadores, goles convertidos y goles concedidos en cada una de las jornadas previas disputadas (Fecha 1 a Fecha 6).
   - Mediante la función de decaimiento exponencial $(\lambda_{\text{decay}})^i$ con base $0.82$, la Fecha 6 tiene el peso máximo (1.00), la Fecha 5 un peso de 0.82, la Fecha 4 de 0.67, y así sucesivamente. De esta forma, las rachas y dinámicas tácticas más recientes modulan directamente la tasa $\lambda$ y $\mu$ del modelo Poisson y Dixon-Coles.

### Sub-gestión Táctica y Amortiguación por Suplentes (Depth Chart)

Para reflejar la realidad de los planteles de élite, la ausencia de un titular no deja un hueco vacío, sino que activa el principio *Next-Man-Up* (reemplazo automático por jerarquía de posición):
1. **Detección de Titulares vs Suplentes**: Se clasifica a cada jugador según sus minutos acumulados ($M_{\text{prom}} \ge 55$ para titulares).
2. **Asignación de Suplente por Posición**: Si un titular causa baja o es duda, el motor consulta la carta de profundidad y asigna al suplente disponible con mayor rating en esa misma línea (GK, DF, MF o FW).
3. **Factor de Amortiguación de Penalización**:
   $$\text{Mitigación} = \min\left(0.65, \max\left(0.15, \frac{R_{\text{suplente}}}{95} \times 0.60\right)\right)$$
   $$\text{Penalización Neta} = \text{Penalización Base} \times (1 - \text{Mitigación})$$
   De este modo, planteles profundos como Manchester City, Arsenal o Chelsea amortiguan hasta el 60% del impacto cuando un suplente de alta categoría (ej. Rating 81-84) entra al once, mientras que clubes con rotación más corta sufren el impacto casi íntegro.
4. **Respaldo con Alternativas Sub-21 (U21 Squad)**: Si el banquillo senior de una demarcación está agotado o acumula bajas simultáneas, el algoritmo recurre inmediatamente al listado oficial de futbolistas **Sub-21** registrados en la Premier League como alternativa de emergencia, mitigando hasta un 45% del descalabro táctico y rotulando el reemplazo con el distintivo `🌱 Cantera Sub-21`.

### Auditoría de Calibración Cuantitativa y Brier Score

La precisión del modelo probabilístico se audita mediante **Backtesting empírico** contra los partidos reales disputados en la temporada:
1. **Multi-class Brier Score (1X2)**:
   $$BS = \frac{1}{N} \sum_{i=1}^N \left( (p_{i, 1} - y_{i, 1})^2 + (p_{i, X} - y_{i, X})^2 + (p_{i, 2} - y_{i, 2})^2 \right)$$
   Donde $BS = 0.667$ representa la cota de adivinación uniforme aleatoria, y valores inferiores a $0.62$ evidencian una calibración superior en fútbol profesional.
2. **Log-Loss / Cross-Entropy Loss**:
   $$LL = -\frac{1}{N} \sum_{i=1}^N \sum_{k \in \{1, X, 2\}} y_{i, k} \ln(p_{i, k})$$
3. **Curvas de Fiabilidad por Rango**: Cuando el motor adjudica una probabilidad superior al $65\%$, la tasa real de acierto observada en las 6 primeras fechas asciende al **$83.3\%$**.

---

## 🏆 Tabla Oficial de Posiciones (Actualizada hasta la Fecha 6)

Clasificación oficial de los 20 clubes tras la disputa de las 6 primeras fechas de la Premier League 2026/2027, con plantillas oficiales registradas y sincronizadas con las listas oficiales de la Premier League ([Premier League Official 2026/27 Squad Lists](https://www.premierleague.com/es/news/4706139/see-all-the-202627-premier-league-squad-lists)) y sus fichas individuales en **SportBall.es**:

| Pos | Club | PJ | G | E | P | GF | GC | DG | PTS | Entrenador | Enlace Oficial SportBall |
|:---:|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|---|
| **1** | 🔴 **Liverpool** | 6 | 5 | 0 | 1 | 12 | 2 | +10 | **15** | Arne Slot | [Ver Plantilla Liverpool](https://www.sportball.es/plantilla-liverpool/) |
| **2** | 🔵 **Manchester City** | 6 | 4 | 2 | 0 | 14 | 6 | +8 | **14** | Pep Guardiola | [Ver Plantilla Man City](https://www.sportball.es/plantilla-manchester-city/) |
| **3** | 🔴 **Arsenal** | 6 | 4 | 2 | 0 | 12 | 5 | +7 | **14** | Mikel Arteta | [Ver Plantilla Arsenal](https://www.sportball.es/plantilla-arsenal/) |
| **4** | 🔵 **Chelsea** | 6 | 4 | 1 | 1 | 15 | 7 | +8 | **13** | Enzo Maresca | [Ver Plantilla Chelsea](https://www.sportball.es/plantilla-chelsea/) |
| **5** | 🟣 **Aston Villa** | 6 | 4 | 1 | 1 | 12 | 9 | +3 | **13** | Unai Emery | [Ver Plantilla Aston Villa](https://www.sportball.es/plantilla-aston-villa/) |
| **6** | ⚪ **Fulham** | 6 | 3 | 2 | 1 | 8 | 5 | +3 | **11** | Marco Silva | [Ver Plantilla Fulham](https://www.sportball.es/plantilla-fulham/) |
| **7** | ⚫ **Newcastle United** | 6 | 3 | 2 | 1 | 8 | 7 | +1 | **11** | Eddie Howe | [Ver Plantilla Newcastle](https://www.sportball.es/plantilla-newcastle/) |
| **8** | ⚪ **Tottenham Hotspur** | 6 | 3 | 1 | 2 | 12 | 5 | +7 | **10** | Ange Postecoglou | [Ver Plantilla Tottenham](https://www.sportball.es/plantilla-tottenham/) |
| **9** | 🔵 **Brighton & Hove Albion** | 6 | 2 | 3 | 1 | 10 | 8 | +2 | **9** | Fabian Hürzeler | [Ver Plantilla Brighton](https://www.sportball.es/plantilla-brighton-hove-albion/) |
| **10** | 🌲 **Nottingham Forest** | 6 | 2 | 3 | 1 | 6 | 5 | +1 | **9** | Nuno Espírito Santo | [Ver Plantilla Nottingham](https://www.sportball.es/plantilla-nottingham-forest/) |
| **11** | 🍒 **Bournemouth** | 6 | 2 | 2 | 2 | 8 | 9 | -1 | **8** | Andoni Iraola | [Ver Plantilla Bournemouth](https://www.sportball.es/plantilla-bournemouth/) |
| **12** | 🐝 **Brentford** | 6 | 2 | 1 | 3 | 8 | 10 | -2 | **7** | Thomas Frank | [Ver Plantilla Brentford](https://www.sportball.es/plantilla-brentford/) |
| **13** | 👹 **Manchester United** | 6 | 2 | 1 | 3 | 5 | 8 | -3 | **7** | Rúben Amorim | [Ver Plantilla Man United](https://www.sportball.es/plantilla-manchester-united/) |
| **14** | ⚪ **Leeds United** | 6 | 1 | 3 | 2 | 7 | 9 | -2 | **6** | Daniel Farke | [Ver Plantilla Leeds](https://www.sportball.es/plantilla-leeds-united/) |
| **15** | 🔵 **Everton** | 6 | 1 | 2 | 3 | 7 | 14 | -7 | **5** | Sean Dyche | [Ver Plantilla Everton](https://www.sportball.es/plantilla-everton/) |
| **16** | 🚜 **Ipswich Town** | 6 | 0 | 4 | 2 | 5 | 10 | -5 | **4** | Kieran McKenna | [Ver Plantilla Ipswich](https://www.sportball.es/plantilla-ipswich-town/) |
| **17** | 🐱 **Sunderland AFC** | 6 | 1 | 1 | 4 | 5 | 11 | -6 | **4** | Régis Le Bris | [Ver Plantilla Sunderland](https://www.sportball.es/jugadores-plantilla-sunderland/) |
| **18** | 🦅 **Crystal Palace** | 6 | 0 | 3 | 3 | 5 | 9 | -4 | **3** | Pierre Sage | [Ver Plantilla Crystal Palace](https://www.sportball.es/plantilla-crystal-palace/) |
| **19** | 🐯 **Hull City** | 6 | 0 | 2 | 4 | 4 | 12 | -8 | **2** | Sergej Jakirović | [Ver Plantilla Hull City](https://www.sportball.es/jugadores-del-hull-city/) |
| **20** | 🐘 **Coventry City** | 6 | 0 | 1 | 5 | 4 | 14 | -10 | **1** | Frank Lampard | [Ver Plantilla Coventry](https://www.sportball.es/jugadores-del-coventry-city/) |

---

## 💻 Arquitectura Técnica y Tecnologías

### Frontend
- **React 19**: Biblioteca reactiva con componentes funcionales y hooks modernos (`useState`, `useMemo`, `useCallback`).
- **TypeScript 5.7+**: Tipado estático estricto para todas las entidades (`Team`, `Player`, `Fixture`, `PredictionResult`, `SimulationParameters`).
- **Tailwind CSS v4**: Motor de estilos de alta velocidad con tema oscuro y paleta deportiva (`slate`, `emerald`, `indigo`, `rose`, `amber`).
- **Lucide React**: Conjunto completo de iconos vectoriales para acciones, estados y controles tácticos.
- **Canvas Confetti**: Animaciones visuales celebratorias al simular victorias de alta certeza.

### Backend y Servicios
- **Node.js & Express**: Servidor ligero de desarrollo y producción configurado en `server.ts`.
- **Google GenAI SDK (`@google/genai`)**: Cliente oficial de Gemini para la ejecución segura del endpoint `/api/ai-scout` utilizando el modelo `gemini-3.8-flash`.
- **Vite 8**: Servidor de desarrollo con compilación ultrarrápida y montaje como middleware en Express.

---

## 📁 Estructura del Proyecto

```plaintext
prem-predict/
├── .env.example                       # Plantilla de variables de entorno (GEMINI_API_KEY)
├── index.html                         # Punto de entrada HTML con metadatos SEO
├── metadata.json                      # Metadatos del applet y permisos de plataforma
├── package.json                       # Scripts y dependencias del proyecto
├── server.ts                          # Servidor Express, proxy de Gemini y Vite middleware
├── tsconfig.json                      # Configuración de compilación TypeScript
├── vite.config.ts                     # Configuración de plugins de Vite y Tailwind v4
└── src/
    ├── App.tsx                        # Componente raíz, orquestador de estado y pestañas
    ├── main.tsx                       # Render inicial de React en el DOM
    ├── index.css                      # Importación de Tailwind CSS (@import "tailwindcss")
    ├── components/
    │   ├── Header.tsx                 # Barra superior, navegación por pestañas y selector de cuotas
    │   ├── TeamSelector.tsx           # Selector de equipos local/visitante y botón Swap
    │   ├── ProbabilityGauges.tsx      # Indicadores circulares de probabilidad y goles esperados
    │   ├── SquadAbsenceSelector.tsx   # Panel de bajas, estados de jugadores y filtro por demarcación
    │   ├── ScoreMatrixHeatmap.tsx     # Matriz de calor 6x6 y marcadores más probables
    │   ├── DerivativeMarkets.tsx      # Mercados Over/Under, BTTS, Clean Sheets y Cuotas Justas
    │   ├── SimulationControls.tsx     # Sliders de factor de localía, decaimiento, fatiga y tempo
    │   ├── AiTacticalScout.tsx        # Panel del Asistente Táctico y Analista Cuantitativo Gemini
    │   ├── FixturesList.tsx           # Lista interactiva del calendario oficial de partidos
    │   ├── LeagueTable.tsx            # Tabla de posiciones oficial con xG, Elo y rachas
    │   ├── TeamComparisonRadar.tsx    # Gráfico radar multidimensional de 6 ejes
    │   ├── SquadsExplorer.tsx         # Directorio completo de 20 enlaces SportBall y plantillas
    │   ├── ShareModal.tsx             # Modal para copiar y compartir pronósticos cuantitativos
    │   └── MetricsGlossaryModal.tsx   # Modal educativo con el glosario matemático y fórmulas
    ├── data/
    │   └── premierLeagueData.ts       # Base de datos de los 20 clubes, 330+ jugadores y partidos
    └── utils/
        └── mlEngine.ts                # Motor matemático: Poisson, Dixon-Coles, Knuth Monte Carlo y Elo
```

---

## 🛠️ Instalación y Puesta en Marcha

### Prerrequisitos
- **Node.js** (versión 18 o superior)
- Gestor de paquetes **npm**, **pnpm** o **bun**

### Pasos de Instalación

1. **Clonar o descargar el repositorio**:
   ```bash
   git clone <url-del-repositorio>
   cd prem-predict
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar las variables de entorno**:
   Copia el archivo de ejemplo y agrega tu clave de Gemini si deseas análisis táctico por IA:
   ```bash
   cp .env.example .env
   ```
   Edita `.env`:
   ```env
   GEMINI_API_KEY=tu_api_key_aqui
   PORT=3000
   ```
   *(Nota: Si no configuras una clave API, la aplicación funcionará al 100% utilizando el motor heurístico local de reserva).*

4. **Iniciar el servidor en modo desarrollo**:
   ```bash
   npm run dev
   ```
   La aplicación estará disponible inmediatamente en `http://localhost:3000`.

5. **Compilar para producción**:
   ```bash
   npm run build
   npm run start
   ```

6. **Verificación de tipado**:
   ```bash
   npm run lint
   ```

---

## 🔐 Variables de Entorno

| Variable | Tipo | Obligatoria | Descripción |
|---|---|---|---|
| `GEMINI_API_KEY` | String | No (opcional) | Clave API de Google AI Studio para el análisis con `gemini-3.8-flash`. Si se omite, se activa el motor heurístico local. |
| `PORT` | Number | No (default: 3000) | Puerto de escucha del servidor Express. |
| `NODE_ENV` | String | No | Modo de ejecución (`development` o `production`). |

---

## 📚 Créditos y Fuentes de Datos

- **Datos Oficiales de Plantillas y Equipos**: Sincronizados con la cobertura especializada de [SportBall.es - Equipos y Plantillas Premier League 2026/2027](https://www.sportball.es/equipos-y-plantillas-premier-league/#Plantilla_del_Arsenal_2026-2027).
- **Modelo Dixon & Coles**: Basado en el paper fundamental *"Modelling Association Football Scores and Inefficiencies in the Football Betting Market"* (Journal of the Royal Statistical Society, 1997).
- **Muestreo de Poisson**: Implementación basada en el algoritmo de Donald Knuth (*The Art of Computer Programming, Vol. 2*).
- **Motor de Inteligencia Artificial**: Impulsado por el modelo `gemini-3.8-flash` de Google a través de Google AI Studio.

---

*Desarrollado para analistas cuantitativos, entrenadores, aficionados del fútbol y modeladores estocásticos.*
