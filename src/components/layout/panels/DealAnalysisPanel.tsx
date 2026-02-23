import { View, Text } from "react-native";
import { Listing } from "../../../types";
import {
  computeDealMetrics,
  formatPrice,
  formatPercent,
  getDaysRemaining,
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

function RuleIndicator({
  label,
  passed,
}: {
  label: string;
  passed: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 4,
      }}
    >
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: passed ? "#16a34a" : "#dc2626",
          marginRight: 8,
        }}
      />
      <Text style={{ fontSize: 13, color: "#64748b", flex: 1 }}>{label}</Text>
      <Text
        style={{
          fontSize: 12,
          fontWeight: "600",
          color: passed ? "#16a34a" : "#dc2626",
        }}
      >
        {passed ? "PASS" : "FAIL"}
      </Text>
    </View>
  );
}

// ─── Bar Graph ───────────────────────────────────────────────────────────────

function BarItem({
  label,
  value,
  maxValue,
  color,
  displayValue,
}: {
  label: string;
  value: number;
  maxValue: number;
  color: string;
  displayValue: string;
}) {
  const pct = maxValue > 0 ? Math.min((value / maxValue) * 100, 100) : 0;
  return (
    <View style={{ marginBottom: 10 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          marginBottom: 3,
        }}
      >
        <Text style={{ fontSize: 11, color: "#64748b" }}>{label}</Text>
        <Text style={{ fontSize: 11, fontWeight: "600", color }}>{displayValue}</Text>
      </View>
      <View
        style={{
          height: 8,
          backgroundColor: "#f1f5f9",
          borderRadius: 4,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${pct}%`,
            height: "100%",
            backgroundColor: color,
            borderRadius: 4,
          }}
        />
      </View>
    </View>
  );
}

// ─── Radial Gauge (SVG-free, pure View) ──────────────────────────────────────

function RadialGauge({
  value,
  maxValue,
  label,
  color,
  size = 100,
}: {
  value: number;
  maxValue: number;
  label: string;
  color: string;
  size?: number;
}) {
  const pct = maxValue > 0 ? Math.min(Math.max(value / maxValue, 0), 1) : 0;
  const degrees = pct * 360;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;

  return (
    <View style={{ alignItems: "center" }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: strokeWidth,
          borderColor: "#f1f5f9",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Filled arc using conic gradient trick — two half-circles */}
        {degrees > 0 && (
          <View
            style={{
              position: "absolute",
              top: -strokeWidth,
              left: -strokeWidth,
              right: -strokeWidth,
              bottom: -strokeWidth,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: "transparent",
              borderTopColor: color,
              borderRightColor: degrees > 90 ? color : "transparent",
              borderBottomColor: degrees > 180 ? color : "transparent",
              borderLeftColor: degrees > 270 ? color : "transparent",
              transform: [{ rotate: "-90deg" }],
            }}
          />
        )}
        <Text style={{ fontSize: 20, fontWeight: "800", color }}>{label}</Text>
      </View>
      <Text style={{ fontSize: 10, color: "#64748b", marginTop: 4 }}>
        {(pct * 100).toFixed(0)}% score
      </Text>
    </View>
  );
}

// ─── Price Breakdown Stacked Bar ─────────────────────────────────────────────

function StackedBar({ listing }: { listing: Listing }) {
  const arv = listing.estimatedArv || 1;
  const contractPct = (listing.contractPrice / arv) * 100;
  const feePct = (listing.assignmentFee / arv) * 100;
  const repairPct = ((listing.estimatedRepairCost || 0) / arv) * 100;
  const profitPct = Math.max(100 - contractPct - feePct - repairPct, 0);

  return (
    <View style={{ marginBottom: 12 }}>
      <View
        style={{
          height: 20,
          borderRadius: 10,
          overflow: "hidden",
          flexDirection: "row",
          backgroundColor: "#f1f5f9",
        }}
      >
        <View style={{ width: `${contractPct}%`, backgroundColor: "#3b82f6" }} />
        <View style={{ width: `${feePct}%`, backgroundColor: "#f59e0b" }} />
        <View style={{ width: `${repairPct}%`, backgroundColor: "#ef4444" }} />
        <View style={{ width: `${profitPct}%`, backgroundColor: "#22c55e" }} />
      </View>
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginTop: 6,
          gap: 8,
        }}
      >
        <Legend color="#3b82f6" label="Contract" />
        <Legend color="#f59e0b" label="Fee" />
        <Legend color="#ef4444" label="Repairs" />
        <Legend color="#22c55e" label="Profit" />
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 2,
          backgroundColor: color,
          marginRight: 4,
        }}
      />
      <Text style={{ fontSize: 10, color: "#64748b" }}>{label}</Text>
    </View>
  );
}

// ─── Main Panel ──────────────────────────────────────────────────────────────

export function DealAnalysisPanel({ listing }: { listing: Listing }) {
  const isHud = listing.source === "hud_reo";
  const metrics = computeDealMetrics(listing);
  const daysToExpiration = getDaysRemaining(listing.contractExpirationDate);
  const daysToClose = getDaysRemaining(listing.closingDeadline);
  let daysListed: number | null = null;
  try {
    if (listing.createdAt) {
      const created =
        typeof listing.createdAt === "string"
          ? new Date(listing.createdAt)
          : listing.createdAt.toDate();
      daysListed = Math.floor(
        (Date.now() - created.getTime()) / (1000 * 60 * 60 * 24)
      );
    }
  } catch {
    daysListed = null;
  }

  const conditionLabels: Record<string, string> = {
    excellent: "Excellent",
    good: "Good",
    fair: "Fair",
    poor: "Poor",
    needs_rehab: "Needs Rehab",
  };

  // Radial gauge score: map grade to 0-100
  const gradeScores: Record<string, number> = { A: 95, B: 75, C: 55, D: 35, F: 15 };
  const dealScore = gradeScores[metrics.grade] || 50;

  return (
    <View style={{ padding: 16 }}>
      {/* HUD Badge */}
      {isHud && (
        <View
          style={{
            backgroundColor: "#1d4ed8",
            borderRadius: 6,
            paddingHorizontal: 10,
            paddingVertical: 4,
            alignSelf: "flex-start",
            marginBottom: 8,
          }}
        >
          <Text style={{ color: "#fff", fontSize: 11, fontWeight: "700" }}>
            GOV FORECLOSURE
          </Text>
        </View>
      )}

      {/* Listing Title */}
      <Text
        style={{ fontSize: 15, fontWeight: "700", color: "#0f172a", marginBottom: 4 }}
        numberOfLines={2}
      >
        {listing.title}
      </Text>
      <Text style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
        {listing.propertyAddress.city}, {listing.propertyAddress.state}
        {listing.propertyAddress.county
          ? ` \u00B7 ${listing.propertyAddress.county} County`
          : ""}
      </Text>
      {isHud && listing.externalId && (
        <Text style={{ fontSize: 11, color: "#2563eb", marginBottom: 12 }}>
          HUD Case #{listing.externalId}
        </Text>
      )}

      {/* HUD no-price fallback */}
      {isHud && listing.totalPrice === 0 ? (
        <View
          style={{
            backgroundColor: "#eff6ff",
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 13, fontWeight: "600", color: "#1d4ed8", marginBottom: 4 }}>
            HUD-Owned Property
          </Text>
          <Text style={{ fontSize: 12, color: "#64748b" }}>
            Visit hudhomestore.gov for pricing, photos, and bidding details.
          </Text>
        </View>
      ) : null}

      {/* Area Market Value for HUD listings */}
      {isHud && listing.estimatedArv > 0 && (
        <Section title="Area Market Value">
          <Row
            label="State Median Home Value"
            value={formatPrice(listing.estimatedArv)}
            color="#2563eb"
          />
          <Text style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>
            Based on Census ACS data for {listing.propertyAddress.state}. Actual value may vary by neighborhood.
          </Text>
        </Section>
      )}

      {/* ─── Deal Score Radial + Grade ─────────────────────────────────── */}
      {!isHud && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#f8fafc",
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
          }}
        >
          <RadialGauge
            value={dealScore}
            maxValue={100}
            label={metrics.grade}
            color={metrics.gradeColor}
            size={72}
          />
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#0f172a" }}>
              Deal Score
            </Text>
            <Text style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
              {metrics.roi >= 20
                ? "Strong investment potential"
                : metrics.roi >= 10
                ? "Moderate opportunity"
                : metrics.roi >= 0
                ? "Marginal returns"
                : "Negative returns"}
            </Text>
            <Text style={{ fontSize: 11, color: metrics.gradeColor, fontWeight: "600", marginTop: 4 }}>
              ROI: {formatPercent(metrics.roi)}
            </Text>
          </View>
        </View>
      )}

      {/* ─── ARV Breakdown Stacked Bar ─────────────────────────────────── */}
      {!isHud && listing.estimatedArv > 0 && (
        <Section title="ARV Breakdown">
          <StackedBar listing={listing} />
        </Section>
      )}

      {/* ─── Financials Bar Graph ──────────────────────────────────────── */}
      {!isHud && (
        <Section title="Financials">
          <BarItem
            label="Contract Price"
            value={listing.contractPrice}
            maxValue={listing.estimatedArv || listing.totalPrice}
            color="#3b82f6"
            displayValue={formatPrice(listing.contractPrice)}
          />
          <BarItem
            label="Assignment Fee"
            value={listing.assignmentFee}
            maxValue={listing.estimatedArv || listing.totalPrice}
            color="#f59e0b"
            displayValue={formatPrice(listing.assignmentFee)}
          />
          <BarItem
            label="Est. Repairs"
            value={listing.estimatedRepairCost || 0}
            maxValue={listing.estimatedArv || listing.totalPrice}
            color="#ef4444"
            displayValue={
              listing.estimatedRepairCost > 0
                ? formatPrice(listing.estimatedRepairCost)
                : "N/A"
            }
          />
          <BarItem
            label="Est. ARV"
            value={listing.estimatedArv || 0}
            maxValue={listing.estimatedArv || listing.totalPrice}
            color="#22c55e"
            displayValue={
              listing.estimatedArv > 0 ? formatPrice(listing.estimatedArv) : "N/A"
            }
          />
          <View
            style={{ height: 1, backgroundColor: "#f1f5f9", marginVertical: 6 }}
          />
          <Row
            label="Total Price"
            value={formatPrice(listing.totalPrice)}
            color="#2563eb"
          />
          <Row
            label="Earnest Money"
            value={
              listing.earnestMoneyDeposit > 0
                ? formatPrice(listing.earnestMoneyDeposit)
                : "N/A"
            }
          />
        </Section>
      )}

      {/* ─── Profit Analysis ───────────────────────────────────────────── */}
      {!isHud && (
        <Section title="Profit Analysis">
          <Row
            label="Potential Profit"
            value={formatPrice(metrics.profit)}
            color={metrics.profit >= 0 ? "#16a34a" : "#dc2626"}
          />
          <Row
            label="ROI"
            value={formatPercent(metrics.roi)}
            color={metrics.roi >= 0 ? "#16a34a" : "#dc2626"}
          />
          {listing.earnestMoneyDeposit > 0 && (
            <Row
              label="Cash-on-Cash"
              value={formatPercent(metrics.cashOnCash)}
              color={metrics.cashOnCash >= 0 ? "#16a34a" : "#dc2626"}
            />
          )}
          <View style={{ marginTop: 8 }}>
            <RuleIndicator
              label={`70% Rule (max ${formatPrice(metrics.seventyPercentMax)})`}
              passed={metrics.meetsSeventyPercent}
            />
          </View>
        </Section>
      )}

      {/* Property Metrics */}
      <Section title="Property">
        <Row label="Type" value={getTypeLabel(listing.propertyType)} />
        <Row
          label="Condition"
          value={conditionLabels[listing.propertyCondition] || listing.propertyCondition}
        />
        {listing.bedrooms > 0 && (
          <Row
            label="Bed / Bath"
            value={`${listing.bedrooms} / ${listing.bathrooms}`}
          />
        )}
        {listing.sqft > 0 && (
          <Row label="Sqft" value={listing.sqft.toLocaleString()} />
        )}
        {listing.lotSizeSqft > 0 && (
          <Row label="Lot Size" value={`${listing.lotSizeSqft.toLocaleString()} sqft`} />
        )}
        {listing.yearBuilt > 0 && (
          <Row label="Year Built" value={String(listing.yearBuilt)} />
        )}
        {metrics.pricePerSqft > 0 && (
          <>
            <View
              style={{
                height: 1,
                backgroundColor: "#f1f5f9",
                marginVertical: 6,
              }}
            />
            <Row label="Price/Sqft" value={`$${metrics.pricePerSqft.toFixed(0)}`} />
            <Row label="ARV/Sqft" value={`$${metrics.arvPerSqft.toFixed(0)}`} />
          </>
        )}
      </Section>

      {/* Engagement */}
      <Section title="Engagement">
        <Row label="Views" value={String(listing.viewCount)} />
        <Row label="Saves" value={String(listing.saveCount)} />
        <Row
          label="Offers"
          value={String(listing.offerCount)}
          color={listing.offerCount > 0 ? "#2563eb" : undefined}
        />
      </Section>

      {/* Timeline */}
      <Section title="Timeline">
        {daysListed !== null && (
          <Row label="Days Listed" value={String(daysListed)} />
        )}
        {daysToExpiration !== null && (
          <Row
            label="Contract Expires"
            value={`${daysToExpiration}d`}
            color={
              daysToExpiration <= 7
                ? "#dc2626"
                : daysToExpiration <= 14
                ? "#ca8a04"
                : "#0f172a"
            }
          />
        )}
        {daysToClose !== null && (
          <Row
            label="Closing Deadline"
            value={`${daysToClose}d`}
            color={
              daysToClose <= 7
                ? "#dc2626"
                : daysToClose <= 14
                ? "#ca8a04"
                : "#0f172a"
            }
          />
        )}
      </Section>
    </View>
  );
}
