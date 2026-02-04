import { BlurView } from "expo-blur";
import { TrendingDown, TrendingUp, TrendingUpDown, X } from "lucide-react-native";
import React from "react";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export interface PredictionResult {
  predictedLevel: number;
  confidence: number;
  trend: "increasing" | "decreasing" | "stable";
  recommendations?: string[];
  currentLevel?: number;
  monthsAhead?: number;
}

interface PredictionModalProps {
  visible: boolean;
  onClose: () => void;
  prediction: PredictionResult | null;
  isLoading: boolean;
  error?: string | null;
}

export function PredictionModal({
  visible,
  onClose,
  prediction,
  isLoading,
  error,
}: PredictionModalProps) {
  const getTrendIcon = () => {
    if (!prediction) return null;
    switch (prediction.trend) {
      case "increasing":
        return <TrendingUp size={24} color="#059669" />;
      case "decreasing":
        return <TrendingDown size={24} color="#dc2626" />;
      default:
        return <TrendingUpDown size={24} color="#64748b" />;
    }
  };

  const getTrendColor = () => {
    if (!prediction) return "#64748b";
    switch (prediction.trend) {
      case "increasing":
        return "#059669";
      case "decreasing":
        return "#dc2626";
      default:
        return "#64748b";
    }
  };

  const getTrendText = () => {
    if (!prediction) return "Stable";
    switch (prediction.trend) {
      case "increasing":
        return "Increasing";
      case "decreasing":
        return "Decreasing";
      default:
        return "Stable";
    }
  };

  const getLevelStatus = (level: number) => {
    if (level < 2.5) return { status: "Safe", color: "#22c55e", bg: "#f0fdf4" };
    if (level >= 2.5 && level <= 5) return { status: "Semi-Critical", color: "#eab308", bg: "#fefce8" };
    return { status: "Critical", color: "#ef4444", bg: "#fef2f2" };
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <BlurView intensity={20} style={styles.blurContainer}>
        <View style={styles.modalContainer}>
          <View style={styles.modalCard}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <Text style={styles.modalTitle}>Future Water Level Prediction</Text>
                <Text style={styles.modalSubtitle}>
                  AI-powered groundwater forecasting
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={onClose}
              >
                <X size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* Content */}
            <ScrollView
              style={styles.content}
              showsVerticalScrollIndicator={false}
            >
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#0891b2" />
                  <Text style={styles.loadingText}>
                    Analyzing data and generating prediction...
                  </Text>
                </View>
              ) : error ? (
                <View style={styles.errorContainer}>
                  <Text style={styles.errorText}>{error}</Text>
                  <Text style={styles.errorSubtext}>
                    Please check your connection and try again.
                  </Text>
                </View>
              ) : prediction ? (
                <>
                  {/* Current Level */}
                  {prediction.currentLevel !== undefined && (
                    <View style={styles.section}>
                      <Text style={styles.sectionLabel}>Current Water Level</Text>
                      <View style={styles.levelCard}>
                        <Text style={styles.levelValue}>
                          {prediction.currentLevel.toFixed(2)}m
                        </Text>
                        {(() => {
                          const status = getLevelStatus(prediction.currentLevel);
                          return (
                            <View
                              style={[
                                styles.statusBadge,
                                { backgroundColor: status.bg },
                              ]}
                            >
                              <Text
                                style={[styles.statusText, { color: status.color }]}
                              >
                                {status.status}
                              </Text>
                            </View>
                          );
                        })()}
                      </View>
                    </View>
                  )}

                  {/* Predicted Level */}
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>
                      Predicted Water Level
                      {prediction.monthsAhead
                        ? ` (${prediction.monthsAhead} months ahead)`
                        : ""}
                    </Text>
                    <View style={styles.predictionCard}>
                      <Text style={styles.predictedValue}>
                        {prediction.predictedLevel.toFixed(2)}m
                      </Text>
                      {(() => {
                        const status = getLevelStatus(prediction.predictedLevel);
                        return (
                          <View
                            style={[
                              styles.statusBadge,
                              { backgroundColor: status.bg },
                            ]}
                          >
                            <Text
                              style={[styles.statusText, { color: status.color }]}
                            >
                              {status.status}
                            </Text>
                          </View>
                        );
                      })()}
                    </View>
                  </View>

                  {/* Trend */}
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Trend Analysis</Text>
                    <View
                      style={[
                        styles.trendCard,
                        { backgroundColor: `${getTrendColor()}15` },
                      ]}
                    >
                      <View style={styles.trendRow}>
                        {getTrendIcon()}
                        <Text
                          style={[styles.trendText, { color: getTrendColor() }]}
                        >
                          {getTrendText()}
                        </Text>
                      </View>
                      {prediction.currentLevel !== undefined && (
                        <Text style={styles.trendChange}>
                          {prediction.trend === "increasing"
                            ? `+${(
                                prediction.predictedLevel -
                                prediction.currentLevel
                              ).toFixed(2)}m`
                            : prediction.trend === "decreasing"
                              ? `${(
                                  prediction.predictedLevel -
                                  prediction.currentLevel
                                ).toFixed(2)}m`
                              : "No significant change"}
                        </Text>
                      )}
                    </View>
                  </View>

                  {/* Confidence */}
                  <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Prediction Confidence</Text>
                    <View style={styles.confidenceCard}>
                      <View style={styles.confidenceBarContainer}>
                        <View
                          style={[
                            styles.confidenceBar,
                            {
                              width: `${prediction.confidence * 100}%`,
                              backgroundColor: prediction.confidence > 0.7
                                ? "#059669"
                                : prediction.confidence > 0.5
                                  ? "#eab308"
                                  : "#dc2626",
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.confidenceText}>
                        {(prediction.confidence * 100).toFixed(0)}%
                      </Text>
                    </View>
                  </View>

                  {/* Recommendations */}
                  {prediction.recommendations &&
                    prediction.recommendations.length > 0 && (
                      <View style={styles.section}>
                        <Text style={styles.sectionLabel}>Recommendations</Text>
                        <View style={styles.recommendationsCard}>
                          {prediction.recommendations.map((rec, index) => (
                            <View key={index} style={styles.recommendationItem}>
                              <View style={styles.recommendationBullet} />
                              <Text style={styles.recommendationText}>{rec}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                </>
              ) : null}
            </ScrollView>

            {/* Footer */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.closeButtonFooter}
                onPress={onClose}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </BlurView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  blurContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    width: "100%",
    maxWidth: 500,
    maxHeight: "90%",
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  headerLeft: {
    flex: 1,
    marginRight: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#64748b",
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
  },
  content: {
    maxHeight: 500,
  },
  loadingContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
  },
  errorContainer: {
    padding: 40,
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#dc2626",
    marginBottom: 8,
    textAlign: "center",
  },
  errorSubtext: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
  },
  section: {
    padding: 24,
    paddingBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  levelCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  levelValue: {
    fontSize: 32,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 12,
  },
  predictionCard: {
    backgroundColor: "#e0f2fe",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  predictedValue: {
    fontSize: 36,
    fontWeight: "700",
    color: "#0891b2",
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  trendCard: {
    borderRadius: 12,
    padding: 16,
  },
  trendRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  trendText: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 8,
  },
  trendChange: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 4,
  },
  confidenceCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  confidenceBarContainer: {
    flex: 1,
    height: 8,
    backgroundColor: "#e2e8f0",
    borderRadius: 4,
    overflow: "hidden",
  },
  confidenceBar: {
    height: "100%",
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    minWidth: 50,
    textAlign: "right",
  },
  recommendationsCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 16,
  },
  recommendationItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  recommendationBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#0891b2",
    marginTop: 6,
    marginRight: 12,
  },
  recommendationText: {
    flex: 1,
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
  },
  footer: {
    padding: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  closeButtonFooter: {
    backgroundColor: "#0891b2",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: "#0891b2",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

