// AI-Powered Analytics Report Generator
// Generates comprehensive groundwater analytics reports with AI insights

const CHATBOT_API_KEY = process.env.EXPO_PUBLIC_CHATBOT_API_KEY;
const CHATBOT_MODEL =
  process.env.EXPO_PUBLIC_CHATBOT_MODEL_ID || "qwen/qwen3-coder:free";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export interface ChartAnalysis {
  chartName: string;
  timeframe: string;
  dataPoints: number;
  keyInsights: string[];
  aiAnalysis: string;
}

export interface AnalyticsReportData {
  timeframe: "6m" | "1y" | "2y";
  generatedAt: string;
  totalStations: number;
  averageWaterLevel: number;

  // Chart data for analysis
  trendData: { x: number; y: number; label: string }[];
  seasonalData: any[];
  rainfallCorrelation: any[];
  rateOfChange: any[];
  demandAvailability: any[];
  stressIndex: any[];
  zoneClassification: any[];
  seasonalPattern: any[];
  stressWaterLevel: any[];
  districtTrends: any[];
}

/**
 * Call OpenRouter API for AI analysis
 */
async function callAI(prompt: string): Promise<string> {
  if (!CHATBOT_API_KEY) {
    throw new Error("Chatbot API key not configured");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000); // Increased to 90 seconds

  try {
    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${CHATBOT_API_KEY}`,
        "HTTP-Referer": "https://technova2026.app",
        "X-Title": "TechNova Analytics Report",
      },
      body: JSON.stringify({
        model: CHATBOT_MODEL,
        messages: [
          {
            role: "system",
            content:
              "You are a groundwater analytics expert. Provide detailed, data-driven analysis of groundwater patterns, trends, and implications. Be specific, quantitative, and actionable.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.6,
        max_tokens: 800,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(
        `API error ${response.status}: ${errorText.slice(0, 100)}`,
      );
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in response");
    }

    return content.trim();
  } catch (error) {
    clearTimeout(timeout);
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timed out. Please try again.");
    }
    throw error;
  }
}

/**
 * Analyze trend chart data
 */
async function analyzeTrendChart(
  data: { x: number; y: number; label: string }[],
  timeframe: string,
): Promise<ChartAnalysis> {
  const values = data.map((d) => d.y);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const trend = values[values.length - 1] - values[0];

  const prompt = `Analyze this groundwater level trend data for ${timeframe}:
- Data points: ${data.length}
- Range: ${min.toFixed(2)}m to ${max.toFixed(2)}m
- Average: ${avg.toFixed(2)}m
- Overall trend: ${trend > 0 ? "+" : ""}${trend.toFixed(2)}m (${trend > 0 ? "rising" : "declining"})
- Recent values: ${values
    .slice(-5)
    .map((v) => v.toFixed(2))
    .join(", ")}m

Provide a 3-4 sentence analysis covering:
1. Overall trend interpretation
2. Key patterns or anomalies
3. Implications for water management
4. Recommendations`;

  const aiAnalysis = await callAI(prompt);

  return {
    chartName: "Water Level Trend",
    timeframe,
    dataPoints: data.length,
    keyInsights: [
      `Average level: ${avg.toFixed(2)}m`,
      `Range: ${min.toFixed(2)}m - ${max.toFixed(2)}m`,
      `Trend: ${trend > 0 ? "Rising" : "Declining"} (${Math.abs(trend).toFixed(2)}m)`,
    ],
    aiAnalysis,
  };
}

/**
 * Analyze seasonal variability
 */
async function analyzeSeasonalData(
  data: any[],
  timeframe: string,
): Promise<ChartAnalysis> {
  if (!data || data.length === 0) {
    return {
      chartName: "Seasonal Variability",
      timeframe,
      dataPoints: 0,
      keyInsights: ["No seasonal data available"],
      aiAnalysis: "Insufficient data for seasonal analysis.",
    };
  }

  const seasonStats = data.map((s) => ({
    season: s.season,
    median: s.median.toFixed(2),
    min: s.min.toFixed(2),
    max: s.max.toFixed(2),
  }));

  const prompt = `Analyze seasonal groundwater patterns for ${timeframe}:
${seasonStats.map((s) => `- ${s.season}: Median ${s.median}m (range: ${s.min}m - ${s.max}m)`).join("\n")}

Provide a 3-4 sentence analysis covering:
1. Seasonal variations and patterns
2. Most/least favorable seasons
3. Recharge periods identification
4. Agricultural implications`;

  const aiAnalysis = await callAI(prompt);

  return {
    chartName: "Seasonal Variability",
    timeframe,
    dataPoints: data.length,
    keyInsights: seasonStats.map((s) => `${s.season}: ${s.median}m median`),
    aiAnalysis,
  };
}

/**
 * Analyze rainfall correlation
 */
async function analyzeRainfallCorrelation(
  data: any[],
  timeframe: string,
): Promise<ChartAnalysis> {
  if (!data || data.length === 0) {
    return {
      chartName: "Rainfall-Groundwater Correlation",
      timeframe,
      dataPoints: 0,
      keyInsights: ["No correlation data available"],
      aiAnalysis: "Insufficient data for correlation analysis.",
    };
  }

  const avgRainfall =
    data.reduce((sum, d) => sum + d.rainfall, 0) / data.length;
  const avgGroundwater =
    data.reduce((sum, d) => sum + d.groundwater, 0) / data.length;

  const prompt = `Analyze rainfall-groundwater correlation for ${timeframe}:
- Data points: ${data.length} months
- Average rainfall: ${avgRainfall.toFixed(1)}mm
- Average groundwater: ${avgGroundwater.toFixed(2)}m
- Data: ${data
    .slice(0, 6)
    .map(
      (d) =>
        `${d.month}: ${d.rainfall.toFixed(0)}mm → ${d.groundwater.toFixed(2)}m`,
    )
    .join(", ")}...

Provide a 3-4 sentence analysis covering:
1. Strength of rainfall-groundwater relationship
2. Recharge lag time patterns
3. Anomalies or deviations
4. Water conservation recommendations`;

  const aiAnalysis = await callAI(prompt);

  return {
    chartName: "Rainfall-Groundwater Correlation",
    timeframe,
    dataPoints: data.length,
    keyInsights: [
      `Average rainfall: ${avgRainfall.toFixed(1)}mm`,
      `Average groundwater: ${avgGroundwater.toFixed(2)}m`,
      `${data.length} months analyzed`,
    ],
    aiAnalysis,
  };
}

/**
 * Analyze rate of change
 */
async function analyzeRateOfChange(
  data: any[],
  timeframe: string,
): Promise<ChartAnalysis> {
  if (!data || data.length === 0) {
    return {
      chartName: "Rate of Change Analysis",
      timeframe,
      dataPoints: 0,
      keyInsights: ["No rate of change data available"],
      aiAnalysis: "Insufficient data for rate of change analysis.",
    };
  }

  const avgRate = data.reduce((sum, d) => sum + d.rate, 0) / data.length;
  const maxRate = Math.max(...data.map((d) => d.rate));
  const minRate = Math.min(...data.map((d) => d.rate));

  const prompt = `Analyze groundwater level rate of change for ${timeframe}:
- Average rate: ${avgRate.toFixed(3)}m/month
- Maximum rise: ${maxRate.toFixed(3)}m/month
- Maximum decline: ${minRate.toFixed(3)}m/month
- Recent rates: ${data
    .slice(-6)
    .map((d) => `${d.month}: ${d.rate > 0 ? "+" : ""}${d.rate.toFixed(3)}m`)
    .join(", ")}

Provide a 3-4 sentence analysis covering:
1. Overall rate of change interpretation
2. Periods of rapid change
3. Stability assessment
4. Management recommendations`;

  const aiAnalysis = await callAI(prompt);

  return {
    chartName: "Rate of Change Analysis",
    timeframe,
    dataPoints: data.length,
    keyInsights: [
      `Average rate: ${avgRate.toFixed(3)}m/month`,
      `Max rise: ${maxRate.toFixed(3)}m/month`,
      `Max decline: ${minRate.toFixed(3)}m/month`,
    ],
    aiAnalysis,
  };
}

/**
 * Analyze demand vs availability
 */
async function analyzeDemandAvailability(
  data: any[],
  timeframe: string,
): Promise<ChartAnalysis> {
  if (!data || data.length === 0) {
    return {
      chartName: "Demand vs Availability",
      timeframe,
      dataPoints: 0,
      keyInsights: ["No demand-availability data available"],
      aiAnalysis: "Insufficient data for demand-availability analysis.",
    };
  }

  const avgDemand = data.reduce((sum, d) => sum + d.demand, 0) / data.length;
  const avgAvailability =
    data.reduce((sum, d) => sum + d.availability, 0) / data.length;
  const gap = avgDemand - avgAvailability;

  const prompt = `Analyze water demand vs availability for ${timeframe}:
- Average demand: ${avgDemand.toFixed(2)} units
- Average availability: ${avgAvailability.toFixed(2)} units
- Gap: ${gap > 0 ? "Deficit" : "Surplus"} of ${Math.abs(gap).toFixed(2)} units
- Recent trends: ${data
    .slice(-6)
    .map(
      (d) =>
        `${d.month}: D=${d.demand.toFixed(1)} A=${d.availability.toFixed(1)}`,
    )
    .join(", ")}

Provide a 3-4 sentence analysis covering:
1. Supply-demand balance assessment
2. Critical deficit periods
3. Resource allocation recommendations
4. Future outlook`;

  const aiAnalysis = await callAI(prompt);

  return {
    chartName: "Demand vs Availability",
    timeframe,
    dataPoints: data.length,
    keyInsights: [
      `Avg demand: ${avgDemand.toFixed(2)} units`,
      `Avg availability: ${avgAvailability.toFixed(2)} units`,
      `Gap: ${Math.abs(gap).toFixed(2)} units ${gap > 0 ? "deficit" : "surplus"}`,
    ],
    aiAnalysis,
  };
}

/**
 * Generate executive summary
 */
async function generateExecutiveSummary(
  reportData: AnalyticsReportData,
  allAnalyses: ChartAnalysis[],
): Promise<string> {
  const criticalInsights = allAnalyses
    .map((a) => a.keyInsights.join("; "))
    .join(" | ");

  const prompt = `Generate an executive summary for a groundwater analytics report (${reportData.timeframe}):

Key Metrics:
- Monitoring stations: ${reportData.totalStations}
- Average water level: ${reportData.averageWaterLevel.toFixed(2)}m
- Analysis period: ${reportData.timeframe}
- Generated: ${reportData.generatedAt}

Chart Analyses Completed:
${allAnalyses.map((a) => `- ${a.chartName}: ${a.dataPoints} data points`).join("\n")}

Critical Insights:
${criticalInsights}

Provide a comprehensive 5-6 sentence executive summary covering:
1. Overall groundwater status
2. Key trends and patterns
3. Critical concerns
4. Positive developments
5. Priority recommendations`;

  return await callAI(prompt);
}

/**
 * Generate complete analytics report with graph images
 */
export async function generateAnalyticsReport(
  reportData: AnalyticsReportData,
  graphImages: { [key: string]: string }, // Base64 encoded images
  onProgress?: (message: string, percent: number) => void,
): Promise<string> {
  const analyses: ChartAnalysis[] = [];

  try {
    // Add delay between API calls to avoid rate limiting
    const delay = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    // Analyze trend chart
    onProgress?.("Analyzing water level trends...", 10);
    try {
      const trendAnalysis = await analyzeTrendChart(
        reportData.trendData,
        reportData.timeframe,
      );
      analyses.push(trendAnalysis);
      await delay(2000); // 2 second delay
    } catch (error) {
      console.error("Error analyzing trends:", error);
      analyses.push({
        chartName: "Water Level Trend",
        timeframe: reportData.timeframe,
        dataPoints: reportData.trendData.length,
        keyInsights: ["Analysis unavailable due to timeout"],
        aiAnalysis:
          "Unable to generate AI analysis for this chart due to API timeout. The data points are visible in the graph above.",
      });
    }

    // Analyze seasonal data
    onProgress?.("Analyzing seasonal patterns...", 25);
    try {
      const seasonalAnalysis = await analyzeSeasonalData(
        reportData.seasonalData,
        reportData.timeframe,
      );
      analyses.push(seasonalAnalysis);
      await delay(2000);
    } catch (error) {
      console.error("Error analyzing seasonal:", error);
    }

    // Analyze rainfall correlation
    onProgress?.("Analyzing rainfall correlation...", 40);
    try {
      const rainfallAnalysis = await analyzeRainfallCorrelation(
        reportData.rainfallCorrelation,
        reportData.timeframe,
      );
      analyses.push(rainfallAnalysis);
      await delay(2000);
    } catch (error) {
      console.error("Error analyzing rainfall:", error);
    }

    // Analyze rate of change
    onProgress?.("Analyzing rate of change...", 55);
    try {
      const rateAnalysis = await analyzeRateOfChange(
        reportData.rateOfChange,
        reportData.timeframe,
      );
      analyses.push(rateAnalysis);
      await delay(2000);
    } catch (error) {
      console.error("Error analyzing rate:", error);
    }

    // Analyze demand vs availability
    onProgress?.("Analyzing demand vs availability...", 70);
    try {
      const demandAnalysis = await analyzeDemandAvailability(
        reportData.demandAvailability,
        reportData.timeframe,
      );
      analyses.push(demandAnalysis);
      await delay(2000);
    } catch (error) {
      console.error("Error analyzing demand:", error);
    }

    // Generate executive summary
    onProgress?.("Generating executive summary...", 85);
    let executiveSummary = "";
    try {
      executiveSummary = await generateExecutiveSummary(reportData, analyses);
    } catch (error) {
      console.error("Error generating summary:", error);
      executiveSummary =
        "Unable to generate executive summary due to API timeout. See individual chart analyses below for detailed insights.";
    }

    // Compile report
    onProgress?.("Compiling final report with images...", 95);
    const report = compileHTMLReport(
      reportData,
      executiveSummary,
      analyses,
      graphImages,
    );

    onProgress?.("Report complete!", 100);
    return report;
  } catch (error) {
    console.error("Error generating report:", error);
    throw new Error(
      `Failed to generate report: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }
}

/**
 * Compile all analyses into a formatted markdown report
 */
function compileMarkdownReport(
  reportData: AnalyticsReportData,
  executiveSummary: string,
  analyses: ChartAnalysis[],
): string {
  const timeframeLabel =
    reportData.timeframe === "6m"
      ? "6 Months"
      : reportData.timeframe === "1y"
        ? "1 Year"
        : "2 Years";

  return `# Groundwater Analytics Report
## AI-Powered Comprehensive Analysis

**Generated:** ${reportData.generatedAt}  
**Analysis Period:** ${timeframeLabel}  
**Monitoring Stations:** ${reportData.totalStations}  
**Average Water Level:** ${reportData.averageWaterLevel.toFixed(2)} meters

---

## Executive Summary

${executiveSummary}

---

${analyses
  .map(
    (analysis, index) => `
## ${index + 1}. ${analysis.chartName}

**Timeframe:** ${analysis.timeframe}  
**Data Points:** ${analysis.dataPoints}

### Key Metrics
${analysis.keyInsights.map((insight) => `- ${insight}`).join("\n")}

### AI Analysis
${analysis.aiAnalysis}

---
`,
  )
  .join("\n")}

## Recommendations

Based on the comprehensive analysis above, the following actions are recommended:

1. **Immediate Monitoring:** Focus on critical zones showing declining trends
2. **Seasonal Planning:** Optimize water usage based on seasonal availability patterns
3. **Recharge Enhancement:** Implement artificial recharge during monsoon periods
4. **Demand Management:** Balance consumption with sustainable availability
5. **Continuous Assessment:** Regular monitoring to track trend changes

---

## Report Methodology

This report was generated using AI-powered analysis (${CHATBOT_MODEL}) of groundwater monitoring data from ${reportData.totalStations} stations over ${timeframeLabel}. The analysis covers multiple dimensions including trends, seasonal patterns, rainfall correlation, rate of change, and supply-demand balance.

**Generated by:** TechNova Groundwater Monitoring System  
**Model:** Qwen3 Coder (via OpenRouter)  
**Analysis Date:** ${reportData.generatedAt}

---

*This is an AI-generated report. Please consult with groundwater experts for critical decision-making.*
`;
}

/**
 * Compile all analyses into a formatted HTML report with embedded images
 */
function compileHTMLReport(
  reportData: AnalyticsReportData,
  executiveSummary: string,
  analyses: ChartAnalysis[],
  graphImages: { [key: string]: string },
): string {
  const timeframeLabel =
    reportData.timeframe === "6m"
      ? "6 Months"
      : reportData.timeframe === "1y"
        ? "1 Year"
        : "2 Years";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Groundwater Analytics Report</title>
  <style>
    @media print {
      @page { margin: 1cm; size: A4; }
      body { margin: 0; }
      .page-break { page-break-before: always; }
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      line-height: 1.6;
      color: #1e293b;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      background: #f8fafc;
    }
    .header {
      background: linear-gradient(135deg, #0891b2 0%, #0e7490 100%);
      color: white;
      padding: 40px;
      border-radius: 12px;
      margin-bottom: 30px;
      box-shadow: 0 4px 20px rgba(8, 145, 178, 0.3);
    }
    h1 {
      margin: 0 0 10px 0;
      font-size: 36px;
      font-weight: 800;
    }
    .subtitle {
      font-size: 18px;
      opacity: 0.9;
      margin: 10px 0;
    }
    .meta-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      background: white;
      padding: 25px;
      border-radius: 12px;
      margin-bottom: 30px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }
    .meta-item {
      padding: 10px;
    }
    .meta-label {
      font-size: 12px;
      text-transform: uppercase;
      color: #64748b;
      font-weight: 600;
      letter-spacing: 0.5px;
    }
    .meta-value {
      font-size: 20px;
      font-weight: 700;
      color: #0891b2;
      margin-top: 5px;
    }
    .section {
      background: white;
      padding: 30px;
      border-radius: 12px;
      margin-bottom: 30px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }
    h2 {
      color: #0891b2;
      font-size: 28px;
      margin-top: 0;
      margin-bottom: 20px;
      border-bottom: 3px solid #0891b2;
      padding-bottom: 10px;
    }
    h3 {
      color: #1e293b;
      font-size: 20px;
      margin-top: 25px;
      margin-bottom: 15px;
    }
    .chart-section {
      background: white;
      padding: 30px;
      border-radius: 12px;
      margin-bottom: 30px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }
    .chart-image {
      width: 100%;
      max-width: 100%;
      height: auto;
      border-radius: 8px;
      margin: 20px 0;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
    .insights-list {
      background: #f1f5f9;
      padding: 20px;
      border-radius: 8px;
      border-left: 4px solid #0891b2;
    }
    .insights-list li {
      margin: 10px 0;
      color: #475569;
    }
    .ai-analysis {
      background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
      padding: 20px;
      border-radius: 8px;
      border-left: 4px solid #0891b2;
      margin-top: 20px;
    }
    .recommendations {
      background: #fef3c7;
      padding: 25px;
      border-radius: 8px;
      border-left: 4px solid #f59e0b;
    }
    .recommendations ol {
      margin: 10px 0;
      padding-left: 20px;
    }
    .recommendations li {
      margin: 12px 0;
      color: #78350f;
      font-weight: 500;
    }
    .footer {
      text-align: center;
      padding: 30px;
      color: #64748b;
      font-size: 14px;
      border-top: 2px solid #e2e8f0;
      margin-top: 40px;
    }
    .badge {
      display: inline-block;
      background: #0891b2;
      color: white;
      padding: 5px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
      margin-right: 10px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>🌊 Groundwater Analytics Report</h1>
    <div class="subtitle">AI-Powered Comprehensive Analysis</div>
    <div class="subtitle">Generated: ${reportData.generatedAt}</div>
  </div>

  <div class="meta-info">
    <div class="meta-item">
      <div class="meta-label">Analysis Period</div>
      <div class="meta-value">${timeframeLabel}</div>
    </div>
    <div class="meta-item">
      <div class="meta-label">Stations Monitored</div>
      <div class="meta-value">${reportData.totalStations}</div>
    </div>
    <div class="meta-item">
      <div class="meta-label">Avg Water Level</div>
      <div class="meta-value">${reportData.averageWaterLevel.toFixed(2)}m</div>
    </div>
    <div class="meta-item">
      <div class="meta-label">Charts Analyzed</div>
      <div class="meta-value">${analyses.length}</div>
    </div>
  </div>

  <div class="section">
    <h2>📊 Executive Summary</h2>
    <p style="font-size: 16px; line-height: 1.8; color: #334155;">${executiveSummary}</p>
  </div>

  ${analyses
    .map(
      (analysis, index) => `
    <div class="chart-section${index > 0 ? " page-break" : ""}">
      <h2>${index + 1}. ${analysis.chartName}</h2>
      
      <div style="margin-bottom: 20px;">
        <span class="badge">Timeframe: ${analysis.timeframe}</span>
        <span class="badge">Data Points: ${analysis.dataPoints}</span>
      </div>

      ${
        graphImages[analysis.chartName]
          ? `
        <img src="${graphImages[analysis.chartName]}" alt="${analysis.chartName}" class="chart-image" />
      `
          : ""
      }

      <h3>📈 Key Metrics</h3>
      <div class="insights-list">
        <ul>
          ${analysis.keyInsights.map((insight) => `<li>${insight}</li>`).join("")}
        </ul>
      </div>

      <h3>🤖 AI Analysis</h3>
      <div class="ai-analysis">
        <p style="margin: 0; font-size: 15px; line-height: 1.8;">${analysis.aiAnalysis}</p>
      </div>
    </div>
  `,
    )
    .join("\n")}

  <div class="section">
    <h2>💡 Recommendations</h2>
    <div class="recommendations">
      <p style="margin-top: 0; font-weight: 600;">Based on the comprehensive analysis above, the following actions are recommended:</p>
      <ol>
        <li><strong>Immediate Monitoring:</strong> Focus on critical zones showing declining trends with enhanced real-time monitoring systems.</li>
        <li><strong>Seasonal Planning:</strong> Optimize water usage based on seasonal availability patterns to ensure sustainable consumption.</li>
        <li><strong>Recharge Enhancement:</strong> Implement artificial recharge structures during monsoon periods to maximize groundwater replenishment.</li>
        <li><strong>Demand Management:</strong> Balance consumption with sustainable availability through water conservation policies and public awareness.</li>
        <li><strong>Continuous Assessment:</strong> Maintain regular monitoring to track trend changes and adjust strategies accordingly.</li>
      </ol>
    </div>
  </div>

  <div class="footer">
    <p><strong>Report Methodology</strong></p>
    <p>This report was generated using AI-powered analysis (${CHATBOT_MODEL}) of groundwater monitoring data from ${reportData.totalStations} stations over ${timeframeLabel}.</p>
    <p>The analysis covers multiple dimensions including trends, seasonal patterns, rainfall correlation, rate of change, and supply-demand balance.</p>
    <p style="margin-top: 20px;"><strong>Generated by:</strong> TechNova Groundwater Monitoring System</p>
    <p><strong>Model:</strong> Qwen3 Coder (via OpenRouter)</p>
    <p><em>This is an AI-generated report. Please consult with groundwater experts for critical decision-making.</em></p>
  </div>
</body>
</html>`;
}
