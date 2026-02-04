import Constants from "expo-constants";
import { Alert } from "react-native";

export interface PredictionParams {
  lat: number;
  lon: number;
  month: number;
  rainfall: number;
  currentWaterLevel: number;
  monthsAhead: number;
}

export interface PredictionResult {
  predictedLevel: number;
  confidence: number;
  trend: "increasing" | "decreasing" | "stable";
  recommendations?: string[];
}

// Get API URL from app.json config or use default
const API_BASE_URL =
  Constants.expoConfig?.extra?.predictionApiUrl ||
  "https://baldricked-symptomatically-ardis.ngrok-free.dev";

export const predictGroundwater = async (
  params: PredictionParams,
): Promise<PredictionResult> => {
  try {
    const body = {
      state: "MP",
      district: "Seoni",
      LAT: params.lat,
      LON: params.lon,
      SITE_TYPE: "Bore Well",
      WLCODE: "TEST-001",
      Date: `2024-${String(params.month).padStart(2, "0")}-01`, // YYYY-MM-DD
      Season: "Pre-Monsoon",
      Rainfall_monthly: Math.round(params.rainfall),
      Rainfall_seasonal: Math.round(params.rainfall),
      Annual_Ground_Water_Draft_Total: 1000.0,
      Annual_Replenishable_Groundwater_Resource: 1500.0,
      Net_Ground_Water_Availability: 500.0,
      Stage_of_development: 0.7,
      Stage_of_development_calc: 0.7,
      Exploitation_Ratio: 0.8,
      Water_Level_Lag1: params.currentWaterLevel,
    };

    console.log("Making prediction request to:", API_BASE_URL);
    console.log("Request body:", JSON.stringify(body, null, 2));

    const res = await fetch(`${API_BASE_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "ngrok-skip-browser-warning": "true",
      },
      body: JSON.stringify(body),
    });

    console.log("Response status:", res.status);

    if (!res.ok) {
      const errorText = await res.text();
      console.error("API error response:", errorText);
      throw new Error(`API error: ${res.status} - ${errorText}`);
    }

    const data = await res.json();
    console.log("Prediction response:", data);

    const predictedLevel = data.predicted_level as number;

    let trend: "increasing" | "decreasing" | "stable" = "stable";
    const difference = predictedLevel - params.currentWaterLevel;

    if (difference > 0.5) trend = "increasing";
    else if (difference < -0.5) trend = "decreasing";

    const recommendations = [];
    if (trend === "decreasing") {
      recommendations.push("Water level is predicted to decrease");
      recommendations.push("Consider water conservation measures");
      recommendations.push("Monitor water levels more frequently");
    } else if (trend === "increasing") {
      recommendations.push("Water level is predicted to increase");
      recommendations.push("Good conditions for groundwater recharge");
    } else {
      recommendations.push("Water level expected to remain stable");
      recommendations.push("Continue current water management practices");
    }

    return {
      predictedLevel,
      confidence: 0.85,
      trend,
      recommendations,
    };
  } catch (error) {
    console.error("Prediction error:", error);

    // Check if it's a network error
    if (
      error instanceof TypeError &&
      error.message === "Network request failed"
    ) {
      Alert.alert(
        "Network Error",
        "Could not connect to prediction server. Please check:\n\n" +
          "1. Your internet connection\n" +
          "2. The prediction server is running\n" +
          "3. The ngrok URL is correct and active\n\n" +
          `Current API URL: ${API_BASE_URL}`,
      );
    } else {
      Alert.alert("Error", "Failed to get prediction from server.");
    }

    throw error;
  }
};
