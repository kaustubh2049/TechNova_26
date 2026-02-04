import { Station } from "@/providers/stations-provider";
import { LinearGradient } from "expo-linear-gradient";
import {
  Activity,
  CloudRain,
  Droplets,
  MapPin,
  Thermometer,
  TrendingDown,
  TrendingUp,
} from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface StationCardProps {
  station: Station & { distance?: number };
  onPress: () => void;
}

export function StationCard({ station, onPress }: StationCardProps) {
  // Calculate health score based on multiple factors
  const calculateHealthScore = (): number => {
    let score = 0;

    // 1. Water Level Score (40 points) - Based on current level vs optimal range
    const optimalMin = 5.0;
    const optimalMax = 15.0;
    const criticalMin = 2.0;

    if (
      station.currentLevel >= optimalMin &&
      station.currentLevel <= optimalMax
    ) {
      score += 40;
    } else if (station.currentLevel > optimalMax) {
      // Above optimal - still good but slightly penalize
      const excess = station.currentLevel - optimalMax;
      score += Math.max(30, 40 - excess * 2);
    } else if (station.currentLevel < criticalMin) {
      // Critical low
      score += 10;
    } else {
      // Below optimal but above critical
      const ratio =
        (station.currentLevel - criticalMin) / (optimalMin - criticalMin);
      score += 20 + ratio * 20;
    }

    // 2. Availability Index Score (25 points)
    score += station.availabilityIndex * 25;

    // 3. Trend Score (20 points) - Positive trend is good
    const recentReadings = station.recentReadings.slice(-3);
    if (recentReadings.length >= 2) {
      const latestTrend =
        recentReadings[recentReadings.length - 1].level -
        recentReadings[0].level;
      if (latestTrend > 0.5) {
        score += 20; // Strong positive trend
      } else if (latestTrend > 0) {
        score += 15; // Moderate positive trend
      } else if (latestTrend > -0.5) {
        score += 10; // Stable
      } else {
        score += 5; // Declining
      }
    } else {
      score += 10; // Neutral if no trend data
    }

    // 4. Battery & Signal Score (10 points)
    const batteryScore = (station.batteryLevel / 100) * 5;
    const signalScore = (station.signalStrength / 100) * 5;
    score += batteryScore + signalScore;

    // 5. Recharge Activity Score (5 points) - Recent recharge events
    if (station.rechargeData.length > 0) {
      const recentRecharge = station.rechargeData.slice(-3);
      const avgRecharge =
        recentRecharge.reduce((sum, r) => sum + r.amount, 0) /
        recentRecharge.length;
      if (avgRecharge > 50) {
        score += 5;
      } else if (avgRecharge > 20) {
        score += 3;
      } else {
        score += 1;
      }
    }

    return Math.min(100, Math.max(0, Math.round(score)));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal":
        return "#059669";
      case "warning":
        return "#ea580c";
      case "critical":
        return "#dc2626";
      default:
        return "#64748b";
    }
  };

  const getScoreColor = (score: number): [string, string] => {
    if (score >= 80) return ["#10b981", "#059669"]; // Excellent - Green
    if (score >= 60) return ["#3b82f6", "#2563eb"]; // Good - Blue
    if (score >= 40) return ["#f59e0b", "#ea580c"]; // Fair - Orange
    return ["#ef4444", "#dc2626"]; // Poor - Red
  };

  const getScoreLabel = (score: number): string => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Poor";
  };

  const getTrendIcon = () => {
    const recentReadings = station.recentReadings.slice(-2);
    if (recentReadings.length < 2) return null;

    const trend = recentReadings[1].level - recentReadings[0].level;
    const trendPercent = ((trend / recentReadings[0].level) * 100).toFixed(1);

    return trend > 0 ? (
      <View style={styles.trendContainer}>
        <TrendingUp size={14} color="#059669" />
        <Text style={[styles.trendText, { color: "#059669" }]}>
          +{trendPercent}%
        </Text>
      </View>
    ) : (
      <View style={styles.trendContainer}>
        <TrendingDown size={14} color="#dc2626" />
        <Text style={[styles.trendText, { color: "#dc2626" }]}>
          {trendPercent}%
        </Text>
      </View>
    );
  };

  const healthScore = calculateHealthScore();
  const scoreColors = getScoreColor(healthScore);
  const scoreLabel = getScoreLabel(healthScore);

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      {/* Header with Station Info and Health Score */}
      <View style={styles.header}>
        <View style={styles.stationInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.stationName}>{station.name}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(station.status) },
              ]}
            >
              <Text style={styles.statusText}>
                {station.status.toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.locationRow}>
            <MapPin size={12} color="#64748b" />
            <Text style={styles.stationLocation}>
              {station.areaName || `${station.district}, ${station.state}`}
            </Text>
            {station.distance !== undefined && (
              <View style={styles.distanceContainer}>
                <Text style={styles.distanceText}>
                  {station.distance < 1
                    ? `${(station.distance * 1000).toFixed(0)}m`
                    : `${station.distance.toFixed(1)}km`}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Health Score Badge */}
        <LinearGradient
          colors={scoreColors}
          style={styles.scoreContainer}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.scoreValue}>{healthScore}</Text>
          <Text style={styles.scoreLabel}>{scoreLabel}</Text>
        </LinearGradient>
      </View>

      {/* Metrics Grid */}
      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <View style={styles.metricHeader}>
            <Droplets size={16} color="#0891b2" />
            <Text style={styles.metricLabel}>Water Level</Text>
          </View>
          <View style={styles.metricValueRow}>
            <Text style={styles.metricNumber}>
              {station.currentLevel.toFixed(2)}m
            </Text>
            {getTrendIcon()}
          </View>
        </View>

        <View style={styles.metricBox}>
          <View style={styles.metricHeader}>
            <Activity size={16} color="#059669" />
            <Text style={styles.metricLabel}>Availability</Text>
          </View>
          <Text
            style={[
              styles.metricNumber,
              { color: getStatusColor(station.status) },
            ]}
          >
            {(station.availabilityIndex * 100).toFixed(0)}%
          </Text>
        </View>
      </View>

      {/* Additional Info Row */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Depth</Text>
          <Text style={styles.infoValue}>{station.depth}m</Text>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Aquifer</Text>
          <Text style={styles.infoValue}>{station.aquiferType}</Text>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Battery</Text>
          <Text
            style={[
              styles.infoValue,
              {
                color:
                  station.batteryLevel > 60
                    ? "#059669"
                    : station.batteryLevel > 30
                      ? "#ea580c"
                      : "#dc2626",
              },
            ]}
          >
            {station.batteryLevel}%
          </Text>
        </View>
      </View>

      {/* District Averages Section */}
      {station.districtAverages && (
        <View style={styles.districtAveragesSection}>
          <Text style={styles.averagesTitle}>
            District Averages ({station.districtAverages.totalReadings}{" "}
            readings)
          </Text>
          <View style={styles.averagesRow}>
            <View style={styles.averageItem}>
              <Droplets size={14} color="#0891b2" />
              <Text style={styles.averageText}>
                {station.districtAverages.avgWaterLevel.toFixed(1)}m
              </Text>
            </View>
            <View style={styles.averageItem}>
              <CloudRain size={14} color="#3b82f6" />
              <Text style={styles.averageText}>
                {station.districtAverages.avgRainfall.toFixed(1)}mm
              </Text>
            </View>
            <View style={styles.averageItem}>
              <Thermometer size={14} color="#f59e0b" />
              <Text style={styles.averageText}>
                {station.districtAverages.avgTemperature.toFixed(1)}°C
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.lastUpdated}>
          Updated{" "}
          {new Date(station.lastUpdated).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
        {station.rechargeData.length > 0 && (
          <View style={styles.rechargeIndicator}>
            <View style={styles.rechargeDot} />
            <Text style={styles.rechargeText}>
              {station.rechargeData.slice(-3).length} recent recharges
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  stationInfo: {
    flex: 1,
    marginRight: 12,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    flexWrap: "wrap",
  },
  stationName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginRight: 10,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    flexWrap: "wrap",
  },
  stationLocation: {
    fontSize: 13,
    color: "#64748b",
    marginLeft: 4,
    flex: 1,
  },
  distanceContainer: {
    backgroundColor: "#e0f2fe",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginLeft: 8,
  },
  distanceText: {
    fontSize: 11,
    color: "#0891b2",
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "700",
    color: "white",
    letterSpacing: 0.5,
  },
  scoreContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "white",
  },
  scoreLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "white",
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 14,
  },
  metricBox: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  metricHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  metricLabel: {
    fontSize: 12,
    color: "#64748b",
    marginLeft: 6,
    fontWeight: "500",
  },
  metricValueRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metricNumber: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0891b2",
  },
  trendContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  trendText: {
    fontSize: 11,
    fontWeight: "600",
    marginLeft: 3,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 12,
    backgroundColor: "#fafbfc",
    borderRadius: 10,
    marginBottom: 12,
  },
  infoItem: {
    alignItems: "center",
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: "#94a3b8",
    marginBottom: 4,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1e293b",
  },
  infoDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#e2e8f0",
  },
  districtAveragesSection: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  averagesTitle: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 8,
  },
  averagesRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    gap: 8,
  },
  averageItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  averageText: {
    fontSize: 12,
    color: "#0f172a",
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 12,
  },
  lastUpdated: {
    fontSize: 11,
    color: "#94a3b8",
    fontWeight: "500",
  },
  rechargeIndicator: {
    flexDirection: "row",
    alignItems: "center",
  },
  rechargeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#10b981",
    marginRight: 6,
  },
  rechargeText: {
    fontSize: 11,
    color: "#059669",
    fontWeight: "600",
  },
});
