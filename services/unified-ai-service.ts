// Unified AI Service using OpenRouter API
// This service provides AI capabilities for chatbot, daily insights, and critical alerts

const OPENROUTE_API_KEY = process.env.EXPO_PUBLIC_OPENROUTE_API_KEY;
const MODEL_ID =
  process.env.EXPO_PUBLIC_MODEL_ID || "tngtech/deepseek-r1t2-chimera:free";
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface AIResponse {
  message: string;
  error?: string;
}

export interface AnalyticsContext {
  avgWaterLevel: number;
  rechargeEvents: number;
  criticalStations: number;
  statewideChange: number;
  nearbyStations: any[];
  regionalData: any[];
  totalStations: number;
}

/**
 * Call OpenRouter API for chat completion
 */
export const callOpenRouter = async (
  messages: Message[],
  temperature: number = 0.7,
  maxTokens: number = 500,
): Promise<AIResponse> => {
  try {
    if (!OPENROUTE_API_KEY || OPENROUTE_API_KEY === "your_api_key_here") {
      console.error("❌ OpenRouter API key not configured");
      return {
        message: "",
        error: "API key not configured",
      };
    }

    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENROUTE_API_KEY}`,
        "HTTP-Referer": "https://technova2026.app",
        "X-Title": "TechNova Groundwater Assistant",
      },
      body: JSON.stringify({
        model: MODEL_ID,
        messages,
        temperature,
        max_tokens: maxTokens,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        `❌ OpenRouter API error: ${response.status} ${response.statusText}`,
        errorText,
      );
      return {
        message: "",
        error: `API error: ${response.status}`,
      };
    }

    const data = await response.json();
    const messageContent = data.choices?.[0]?.message?.content || "";

    if (!messageContent) {
      return {
        message: "",
        error: "No response from AI",
      };
    }

    return {
      message: messageContent.trim(),
    };
  } catch (error) {
    console.error("❌ OpenRouter API call failed:", error);
    return {
      message: "",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Generate dynamic daily insight based on current analytics
 */
export const generateDailyInsight = async (
  analytics: AnalyticsContext,
): Promise<string> => {
  try {
    const systemPrompt = `You are a groundwater data analyst providing brief, actionable daily insights for water resource managers and researchers. 
Your insights should be:
- Concise (max 2-3 sentences)
- Data-driven and specific
- Highlight key trends or concerns
- Actionable when possible`;

    const userPrompt = `Based on today's groundwater monitoring data, provide a brief daily insight:

Current Metrics:
- Average Water Level: ${analytics.avgWaterLevel.toFixed(1)} meters
- Critical Stations: ${analytics.criticalStations} out of ${analytics.totalStations} total stations
- Recharge Events: ${analytics.rechargeEvents} detected
- State-wide Change: ${analytics.statewideChange.toFixed(2)}%
- Regional Status: ${analytics.regionalData.map((r) => `${r.state}: ${r.status}`).join(", ")}

Provide a single paragraph (2-3 sentences) summarizing the most important observation and its implications.`;

    const response = await callOpenRouter(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      0.7,
      150,
    );

    if (response.error) {
      // Fallback insight
      return `Groundwater levels are ${analytics.statewideChange >= 0 ? "stable" : "declining"} overall. ${analytics.criticalStations} critical zones ${analytics.criticalStations > 5 ? "require immediate attention" : "are being monitored"} in your region.`;
    }

    return response.message;
  } catch (error) {
    console.error("❌ Failed to generate daily insight:", error);
    return `Groundwater levels are ${analytics.statewideChange >= 0 ? "stable" : "declining"} overall. ${analytics.criticalStations} critical zones are being monitored in your region.`;
  }
};

/**
 * Generate critical alert based on analytics
 */
export const generateCriticalAlert = async (
  analytics: AnalyticsContext,
): Promise<{ title: string; description: string; severity: string }> => {
  try {
    const systemPrompt = `You are a groundwater monitoring system generating critical alerts. 
Generate concise, actionable alerts that:
- Are urgent but not alarmist
- Include specific numbers and locations
- Provide clear implications
- Format: Return JSON with "title" (4-6 words), "description" (1-2 sentences), and "severity" (critical/warning/normal)`;

    const userPrompt = `Generate a critical alert for groundwater monitoring:

Current Status:
- Critical Stations: ${analytics.criticalStations}
- Total Stations: ${analytics.totalStations}
- Average Water Level: ${analytics.avgWaterLevel.toFixed(1)} meters
- State-wide Change: ${analytics.statewideChange.toFixed(2)}%
- Recharge Events: ${analytics.rechargeEvents}

Most Affected Regions:
${analytics.regionalData
  .filter((r) => r.status === "critical" || r.status === "warning")
  .map((r) => `${r.state}: ${r.avgLevel.toFixed(1)}m (${r.status})`)
  .join("\n")}

Generate an alert about the most critical issue. Return ONLY valid JSON with keys: title, description, severity`;

    const response = await callOpenRouter(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      0.6,
      200,
    );

    if (response.error) {
      // Fallback alert
      return {
        title: "Abnormal Decline Detected",
        description: `${analytics.criticalStations} stations show significant water level decline. Recharge potential is failing to meet current demand.`,
        severity: analytics.criticalStations > 5 ? "critical" : "warning",
      };
    }

    // Try to parse JSON response
    try {
      // Extract JSON from potential markdown code blocks
      let jsonStr = response.message;
      const jsonMatch = jsonStr.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1];
      }

      const alert = JSON.parse(jsonStr);
      return {
        title: alert.title || "Alert Generated",
        description: alert.description || response.message,
        severity: alert.severity || "warning",
      };
    } catch (parseError) {
      // If not JSON, use the text response
      return {
        title: "Critical Monitoring Alert",
        description: response.message,
        severity: analytics.criticalStations > 5 ? "critical" : "warning",
      };
    }
  } catch (error) {
    console.error("❌ Failed to generate critical alert:", error);
    return {
      title: "Abnormal Decline Detected",
      description: `${analytics.criticalStations} stations show significant water level decline. Recharge potential is failing to meet current demand.`,
      severity: analytics.criticalStations > 5 ? "critical" : "warning",
    };
  }
};

/**
 * Chat with AI assistant about groundwater data
 */
export const chatWithAI = async (
  messages: Message[],
  analytics: AnalyticsContext,
): Promise<AIResponse> => {
  try {
    const systemPrompt = `You are an AI assistant specializing in groundwater monitoring and water resource management. 
You help researchers, policymakers, and water managers understand groundwater data and trends.

Current System Data:
- Average Water Level: ${analytics.avgWaterLevel.toFixed(1)} m
- Recharge Events: ${analytics.rechargeEvents}
- Critical Stations: ${analytics.criticalStations} out of ${analytics.totalStations}
- State-wide Change: ${analytics.statewideChange.toFixed(2)}%
- Regional Overview: ${analytics.regionalData.map((r) => `${r.state}: ${r.avgLevel.toFixed(1)}m (${r.status})`).join(", ")}

Provide helpful, concise, and data-driven responses. Reference specific numbers when relevant.`;

    const fullMessages = [
      { role: "system" as const, content: systemPrompt },
      ...messages,
    ];

    const response = await callOpenRouter(fullMessages, 0.7, 500);

    if (response.error) {
      return {
        message: getFallbackResponse(
          messages[messages.length - 1]?.content || "",
          analytics,
        ),
        error: response.error,
      };
    }

    return response;
  } catch (error) {
    console.error("❌ Chat with AI failed:", error);
    return {
      message: getFallbackResponse(
        messages[messages.length - 1]?.content || "",
        analytics,
      ),
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

/**
 * Fallback response when AI is unavailable
 */
const getFallbackResponse = (
  question: string,
  analytics: AnalyticsContext,
): string => {
  const q = question.toLowerCase();

  if (q.includes("average") && (q.includes("level") || q.includes("water"))) {
    return `Current average water level across all monitoring stations is ${analytics.avgWaterLevel.toFixed(1)} meters.`;
  }

  if (q.includes("recharge")) {
    return `There are ${analytics.rechargeEvents} recharge events detected across the monitoring network, indicating ${analytics.rechargeEvents > 100 ? "good" : "limited"} groundwater replenishment activity.`;
  }

  if (q.includes("critical")) {
    return `${analytics.criticalStations} stations out of ${analytics.totalStations} total are currently in critical status (${((analytics.criticalStations / analytics.totalStations) * 100).toFixed(1)}%).`;
  }

  if (q.includes("region") || q.includes("state")) {
    const regionalSummary = analytics.regionalData
      .map((r) => `${r.state}: ${r.avgLevel.toFixed(1)}m (${r.status})`)
      .join(", ");
    return `Regional overview — ${regionalSummary}. ${analytics.regionalData.filter((r) => r.status === "critical").length} regions are in critical status.`;
  }

  if (q.includes("trend") || q.includes("change")) {
    return `State-wide water levels have ${analytics.statewideChange >= 0 ? "increased" : "decreased"} by ${Math.abs(analytics.statewideChange).toFixed(2)}%. ${analytics.criticalStations} stations require immediate attention.`;
  }

  if (q.includes("summary") || q.includes("overview")) {
    return `System Overview: Average water level is ${analytics.avgWaterLevel.toFixed(1)}m across ${analytics.totalStations} stations. ${analytics.criticalStations} stations are critical. ${analytics.rechargeEvents} recharge events detected. State-wide change: ${analytics.statewideChange >= 0 ? "+" : ""}${analytics.statewideChange.toFixed(2)}%.`;
  }

  return `I can help you understand groundwater data. Current average level: ${analytics.avgWaterLevel.toFixed(1)}m, Critical stations: ${analytics.criticalStations}. Try asking: "What is the average water level?" or "Which regions are critical?"`;
};
