# Station Card Upgrade - Health Score System

## Overview

Completely redesigned station card with a comprehensive health scoring system based on multiple data-driven factors from the database.

## Health Score Algorithm (100 Points Total)

### 1. Water Level Score (40 points)

- **Optimal Range** (5.0m - 15.0m): Full 40 points
- **Above Optimal**: 30-40 points (decreases with excess)
- **Below Optimal but Above Critical**: 20-40 points (proportional)
- **Critical Low** (<2.0m): Only 10 points

### 2. Availability Index (25 points)

- Direct multiplication: `availabilityIndex * 25`
- Higher availability = better score

### 3. Trend Analysis (20 points)

- **Strong Positive Trend** (>0.5m increase): 20 points
- **Moderate Positive Trend** (0-0.5m increase): 15 points
- **Stable** (-0.5 to 0m): 10 points
- **Declining** (<-0.5m): 5 points

### 4. System Health (10 points)

- **Battery Level**: 5 points max (proportional to %)
- **Signal Strength**: 5 points max (proportional to %)

### 5. Recharge Activity (5 points)

- **High Recharge** (>50mm avg): 5 points
- **Moderate Recharge** (20-50mm avg): 3 points
- **Low Recharge** (<20mm avg): 1 point

## Score Categories

| Score Range | Label     | Color  | Status              |
| ----------- | --------- | ------ | ------------------- |
| 80-100      | Excellent | Green  | Optimal performance |
| 60-79       | Good      | Blue   | Healthy operation   |
| 40-59       | Fair      | Orange | Needs monitoring    |
| 0-39        | Poor      | Red    | Requires attention  |

## Card Features

### Visual Enhancements

- **Circular Gradient Badge**: Shows health score with dynamic colors
- **Trend Indicators**: Real-time % change with up/down arrows
- **Metrics Grid**: Water level & availability with icons
- **Info Bar**: Depth, aquifer type, battery status
- **Recharge Indicator**: Shows recent recharge activity

### Data Displayed

1. **Header**
   - Station name (bold, prominent)
   - Location (district, state with icon)
   - Distance from user
   - Status badge (Normal/Warning/Critical)
   - Health score badge (circular gradient)

2. **Metrics**
   - Water Level: Current depth with trend percentage
   - Availability Index: Percentage with status color

3. **Additional Info**
   - Depth: Total well depth in meters
   - Aquifer Type: Geological formation
   - Battery Level: With color coding (green/orange/red)

4. **Footer**
   - Last updated time
   - Recent recharge events count

## Color Coding System

### Status Colors

- **Normal**: Green (#059669)
- **Warning**: Orange (#ea580c)
- **Critical**: Red (#dc2626)

### Score Colors (Gradient)

- **Excellent**: Green shades (#10b981 → #059669)
- **Good**: Blue shades (#3b82f6 → #2563eb)
- **Fair**: Orange shades (#f59e0b → #ea580c)
- **Poor**: Red shades (#ef4444 → #dc2626)

### Battery Colors

- **>60%**: Green (#059669)
- **30-60%**: Orange (#ea580c)
- **<30%**: Red (#dc2626)

## Design Improvements

### Before → After

- ❌ Flat design → ✅ Modern with gradients and depth
- ❌ Basic metrics → ✅ Comprehensive health score
- ❌ Static display → ✅ Dynamic trend indicators
- ❌ Limited info → ✅ Rich context (aquifer, depth, battery)
- ❌ Simple status → ✅ Multi-factor scoring system

### Enhanced Styling

- Larger card with 16px border radius (rounded corners)
- Elevated shadow for depth (elevation: 6)
- Subtle border (#f1f5f9)
- Info boxes with background (#f8fafc)
- Better spacing and padding
- Icon integration for visual clarity

## Usage

```tsx
<StationCard
  station={stationData}
  onPress={() => navigateToDetails(stationData.id)}
/>
```

The card automatically:

- Calculates health score on render
- Applies appropriate colors based on status
- Shows trend analysis from recent readings
- Displays recharge activity if available

## Data Requirements

The card expects Station objects with:

- `currentLevel`: number (water level in meters)
- `availabilityIndex`: number (0-1)
- `recentReadings`: array with at least 2 entries
- `batteryLevel`: number (0-100)
- `signalStrength`: number (0-100)
- `rechargeData`: array of recent recharge events
- `depth`: number (well depth)
- `aquiferType`: string
- `status`: "normal" | "warning" | "critical"

## Performance Notes

- Score calculation: O(n) where n = recentReadings length
- Memoization not needed (calculations are fast)
- Re-renders only when station data changes
- No external API calls in component

## Future Enhancements

Possible additions:

1. **Animation**: Fade-in effect on score badge
2. **Interactive Graph**: Mini sparkline of recent trends
3. **Alerts**: Visual indicators for anomalies
4. **Comparison**: Show vs. district average
5. **Prediction**: Forecast next week's score

---

**Status**: ✅ Complete and Production Ready  
**Last Updated**: January 18, 2026
