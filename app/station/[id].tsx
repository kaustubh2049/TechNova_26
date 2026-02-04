import { MetadataTab } from "@/components/metadata-tab";
import { RechargeTab } from "@/components/recharge-tab";
import { TrendsTab } from "@/components/trends-tab";
import { WaterLevelChart } from "@/components/water-level-chart";
import { useStations } from "@/providers/stations-provider";
import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  CloudRain,
  Droplets,
  Thermometer,
  TrendingDown,
  TrendingUp,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function StationDetailContent() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getStationById, getStationReadings } = useStations();
  const [selectedTab, setSelectedTab] = useState<
    "trends" | "recharge" | "metadata"
  >("trends");
  const [chartTimeframe, setChartTimeframe] = useState<"6m" | "1y" | "2y">(
    "6m",
  );
  const [latestWaterLevel, setLatestWaterLevel] = useState<number | null>(null);

  const station = getStationById(id!);

  // Fetch latest water level from district_data table
  useEffect(() => {
    if (station) {
      const fetchLatestReading = async () => {
        const readings = await getStationReadings(
          station.latitude,
          station.longitude,
          chartTimeframe,
        );
        if (readings.length > 0) {
          // Get the most recent reading (last in the array since it's in chronological order)
          const latest = readings[readings.length - 1];
          setLatestWaterLevel(latest.Water_Level);
        } else {
          // Fallback to station's current level if no readings available
          setLatestWaterLevel(station.currentLevel);
        }
      };
      fetchLatestReading();
    }
  }, [station, chartTimeframe, getStationReadings]);

  // Use latest water level from district_data, fallback to station.currentLevel
  const displayWaterLevel = latestWaterLevel ?? station?.currentLevel ?? 0;

  if (!station) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Station not found</Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButtonError}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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

  const getBatteryColor = (level: number) => {
    if (level >= 70) return "#10b981";
    if (level >= 40) return "#f59e0b";
    return "#ef4444";
  };

  const getTrendInfo = () => {
    const recentReadings = station.recentReadings.slice(-2);
    if (recentReadings.length < 2) {
      return { trend: "Rising", color: "#059669", icon: TrendingUp };
    }

    const trend = recentReadings[1].level - recentReadings[0].level;
    if (trend > 0) {
      return { trend: "Rising", color: "#059669", icon: TrendingUp };
    }
    return { trend: "Declining", color: "#dc2626", icon: TrendingDown };
  };

  const trendInfo = getTrendInfo();
  const TrendIcon = trendInfo.icon;

  const tabs = [
    { key: "trends" as const, label: "Trends" },
    { key: "recharge" as const, label: "Recharge" },
    { key: "metadata" as const, label: "Metadata" },
  ];

  const timeframes: Array<{ key: "6m" | "1y" | "2y"; label: string }> = [
    { key: "6m", label: "6M" },
    { key: "1y", label: "1Y" },
    { key: "2y", label: "2Y" },
  ];

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#0f172a" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text
            style={styles.stationName}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {station.name}
          </Text>
          <Text
            style={styles.stationLocation}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {station.areaName || `${station.district}, ${station.state}`}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Water Level Chart Card */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Water Level</Text>
            <View style={styles.timeframeButtons}>
              {timeframes.map((tf) => (
                <TouchableOpacity
                  key={tf.key}
                  style={[
                    styles.timeframeButton,
                    chartTimeframe === tf.key && styles.timeframeButtonActive,
                  ]}
                  onPress={() => setChartTimeframe(tf.key)}
                >
                  <Text
                    style={[
                      styles.timeframeButtonText,
                      chartTimeframe === tf.key &&
                        styles.timeframeButtonTextActive,
                    ]}
                  >
                    {tf.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <WaterLevelChart station={station} timeframe={chartTimeframe} />

          <View style={styles.chartFooter}>
            <View style={styles.currentInfo}>
              <Text style={styles.currentLabel}>Current: </Text>
              <Text style={styles.currentValue}>
                {displayWaterLevel.toFixed(2)}m
              </Text>
            </View>
            <View style={styles.trendInfo}>
              <Text style={styles.trendLabel}>Trend: </Text>
              <View style={styles.trendBadge}>
                <TrendIcon size={14} color={trendInfo.color} />
                <Text style={[styles.trendText, { color: trendInfo.color }]}>
                  {trendInfo.trend}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Info Cards Grid */}
        <View style={styles.infoGrid}>
          {/* Latest Water Level Card */}
          <View style={styles.infoCard}>
            <Text style={styles.infoCardLabel}>Latest Water Level</Text>
            <Text style={styles.infoCardValue}>
              {displayWaterLevel.toFixed(2)}m
            </Text>
            <Text style={styles.infoCardSubtext}>below ground level</Text>
          </View>

          {/* Status Card */}
          <View style={styles.infoCard}>
            <Text style={styles.infoCardLabel}>Status</Text>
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

          {/* Groundwater Availability Card */}
          <View style={styles.infoCard}>
            <Text style={styles.infoCardLabel}>Groundwater Availability</Text>
            <View style={styles.availabilityContainer}>
              <Droplets size={32} color="#059669" />
              <Text style={styles.availabilityValue}>
                {Math.round(station.availabilityIndex * 100)}%
              </Text>
            </View>
          </View>
        </View>

        {/* District Averages Section */}
        {station.districtAverages && (
          <View style={styles.districtAveragesSection}>
            <Text style={styles.sectionTitle}>District Averages</Text>
            <Text style={styles.sectionSubtitle}>
              Based on {station.districtAverages.totalReadings} readings
            </Text>
            <View style={styles.averagesGrid}>
              <View style={styles.averageCard}>
                <Droplets size={24} color="#0891b2" />
                <Text style={styles.averageLabel}>Water Level</Text>
                <Text style={styles.averageValue}>
                  {station.districtAverages.avgWaterLevel.toFixed(2)}m
                </Text>
              </View>
              <View style={styles.averageCard}>
                <CloudRain size={24} color="#3b82f6" />
                <Text style={styles.averageLabel}>Rainfall</Text>
                <Text style={styles.averageValue}>
                  {station.districtAverages.avgRainfall.toFixed(2)}mm
                </Text>
              </View>
              <View style={styles.averageCard}>
                <Thermometer size={24} color="#f59e0b" />
                <Text style={styles.averageLabel}>Temperature</Text>
                <Text style={styles.averageValue}>
                  {station.districtAverages.avgTemperature.toFixed(1)}°C
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, selectedTab === tab.key && styles.tabActive]}
              onPress={() => setSelectedTab(tab.key)}
            >
              <Text
                style={[
                  styles.tabText,
                  selectedTab === tab.key && styles.tabTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {selectedTab === "trends" && <TrendsTab station={station} />}
          {selectedTab === "recharge" && <RechargeTab station={station} />}
          {selectedTab === "metadata" && <MetadataTab station={station} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default function StationDetailScreen() {
  return <StationDetailContent />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#dc2626",
    marginBottom: 20,
  },
  backButtonError: {
    backgroundColor: "#0891b2",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backButtonText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
    marginRight: 12,
    minWidth: 0,
  },
  stationName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    lineHeight: 22,
  },
  stationLocation: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
  },
  batteryIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  batteryText: {
    fontSize: 11,
    fontWeight: "700",
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  chartCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    margin: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  timeframeButtons: {
    flexDirection: "row",
    gap: 4,
  },
  timeframeButton: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: "#f1f5f9",
  },
  timeframeButtonActive: {
    backgroundColor: "#0891b2",
  },
  timeframeButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748b",
  },
  timeframeButtonTextActive: {
    color: "white",
  },
  chartFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  currentInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  currentLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  currentValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  trendInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  trendLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  trendText: {
    fontSize: 14,
    fontWeight: "600",
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  infoCard: {
    flex: 1,
    minWidth: "30%",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  infoCardLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 12,
  },
  infoCardValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0891b2",
  },
  infoCardSubtext: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 4,
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
    color: "white",
    letterSpacing: 0.5,
  },
  availabilityContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  availabilityValue: {
    fontSize: 24,
    fontWeight: "800",
    color: "#059669",
  },
  districtAveragesSection: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 16,
  },
  averagesGrid: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between",
  },
  averageCard: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    gap: 6,
  },
  averageLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    textAlign: "center",
  },
  averageValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: "white",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: "#0891b2",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#94a3b8",
  },
  tabTextActive: {
    color: "#0891b2",
  },
  tabContent: {
    backgroundColor: "white",
    minHeight: 400,
  },
});
