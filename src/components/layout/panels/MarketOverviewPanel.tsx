import { View, Text } from "react-native";
import { useInfoPanelStore } from "../../../store/infoPanel";
import {
  computeMarketStats,
  formatPrice,
  getTypeLabel,
} from "../../../utils/dealAnalysis";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text
        style={{
          fontSize: 11,
          fontWeight: "700",
          color: "#64748b",
          letterSpacing: 0.5,
          textTransform: "uppercase",
          marginBottom: 8,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

function Row({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 4,
      }}
    >
      <Text style={{ fontSize: 13, color: "#64748b" }}>{label}</Text>
      <Text
        style={{
          fontSize: 13,
          fontWeight: "600",
          color: color || "#0f172a",
        }}
      >
        {value}
      </Text>
    </View>
  );
}

function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#f8fafc",
        borderRadius: 10,
        padding: 12,
        marginRight: 8,
      }}
    >
      <Text style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>
        {label}
      </Text>
      <Text style={{ fontSize: 18, fontWeight: "700", color: "#0f172a" }}>
        {value}
      </Text>
      {sub && (
        <Text style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>
          {sub}
        </Text>
      )}
    </View>
  );
}

const TYPE_COLORS: Record<string, string> = {
  single_family: "#2563eb",
  multi_family: "#7c3aed",
  condo: "#0891b2",
  townhouse: "#059669",
  land: "#ca8a04",
  commercial: "#dc2626",
  mobile_home: "#ea580c",
  other: "#64748b",
};

export function MarketOverviewPanel() {
  const visibleListings = useInfoPanelStore((s) => s.visibleListings);
  const stats = computeMarketStats(visibleListings);

  if (!stats) {
    return (
      <View style={{ padding: 16, alignItems: "center" }}>
        <Text style={{ fontSize: 32, marginBottom: 8 }}>{"\u{1F4CA}"}</Text>
        <Text
          style={{
            fontSize: 14,
            fontWeight: "600",
            color: "#0f172a",
            marginBottom: 4,
          }}
        >
          Market Analytics
        </Text>
        <Text style={{ fontSize: 13, color: "#64748b", textAlign: "center" }}>
          Stats will appear here as listings load
        </Text>
      </View>
    );
  }

  return (
    <View style={{ padding: 16 }}>
      {/* Summary Cards */}
      <View style={{ flexDirection: "row", marginBottom: 16 }}>
        <StatCard label="Listings" value={String(stats.count)} />
        <StatCard label="Avg Price" value={formatPrice(stats.avgPrice)} />
      </View>

      {/* Price Distribution */}
      <Section title="Price Distribution">
        <Row label="Minimum" value={formatPrice(stats.minPrice)} />
        <Row label="Maximum" value={formatPrice(stats.maxPrice)} />
        <Row label="Average" value={formatPrice(stats.avgPrice)} />
        <Row
          label="Median"
          value={formatPrice(stats.medianPrice)}
          color="#2563eb"
        />
      </Section>

      {/* Investment Metrics */}
      <Section title="Investment Metrics">
        {stats.avgArv > 0 && (
          <Row label="Avg ARV" value={formatPrice(stats.avgArv)} />
        )}
        <Row label="Avg Assignment Fee" value={formatPrice(stats.avgAssignmentFee)} />
        {stats.avgRepairCost > 0 && (
          <Row
            label="Avg Repair Cost"
            value={formatPrice(stats.avgRepairCost)}
            color="#dc2626"
          />
        )}
        {stats.avgPricePerSqft > 0 && (
          <Row
            label="Avg Price/Sqft"
            value={`$${stats.avgPricePerSqft.toFixed(0)}`}
          />
        )}
      </Section>

      {/* Property Types */}
      <Section title="Property Types">
        {stats.propertyTypeBreakdown.map((item) => (
          <View key={item.type} style={{ marginBottom: 8 }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 4,
              }}
            >
              <Text style={{ fontSize: 12, color: "#64748b" }}>
                {getTypeLabel(item.type)}
              </Text>
              <Text style={{ fontSize: 12, color: "#0f172a", fontWeight: "600" }}>
                {item.count} ({item.pct.toFixed(0)}%)
              </Text>
            </View>
            <View
              style={{
                height: 6,
                backgroundColor: "#f1f5f9",
                borderRadius: 3,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: TYPE_COLORS[item.type] || "#64748b",
                  width: `${item.pct}%`,
                }}
              />
            </View>
          </View>
        ))}
      </Section>

      {/* Market Activity */}
      <Section title="Market Activity">
        <Row
          label="Avg Views/Listing"
          value={stats.avgViews.toFixed(1)}
        />
        <Row
          label="Avg Offers/Listing"
          value={stats.avgOffers.toFixed(1)}
        />
      </Section>
    </View>
  );
}
