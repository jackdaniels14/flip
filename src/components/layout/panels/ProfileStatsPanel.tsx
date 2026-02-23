import { View, Text } from "react-native";
import { useAuthStore } from "../../../store/auth";

function StatBox({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#f8fafc",
        borderRadius: 10,
        padding: 12,
        alignItems: "center",
        marginHorizontal: 4,
      }}
    >
      <Text style={{ fontSize: 20, fontWeight: "700", color: "#0f172a" }}>
        {value}
      </Text>
      <Text style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
        {label}
      </Text>
    </View>
  );
}

export function ProfileStatsPanel() {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return (
      <View style={{ padding: 16, alignItems: "center" }}>
        <Text style={{ fontSize: 13, color: "#64748b" }}>Not signed in</Text>
      </View>
    );
  }

  return (
    <View style={{ padding: 16 }}>
      <Text
        style={{
          fontSize: 11,
          fontWeight: "700",
          color: "#64748b",
          letterSpacing: 0.5,
          textTransform: "uppercase",
          marginBottom: 12,
        }}
      >
        Your Portfolio
      </Text>

      <View style={{ flexDirection: "row", marginBottom: 16 }}>
        <StatBox label="Listings" value={String(user.listingCount || 0)} />
        <StatBox label="Deals" value={String(user.completedTransactionCount || 0)} />
      </View>

      <View style={{ flexDirection: "row", marginBottom: 20 }}>
        <StatBox
          label="Rating"
          value={
            user.ratingCount > 0
              ? `${user.ratingAvg.toFixed(1)}\u{2B50}`
              : "N/A"
          }
        />
        <StatBox
          label="Reviews"
          value={String(user.ratingCount || 0)}
        />
      </View>

      {/* Stripe Status */}
      <View
        style={{
          backgroundColor: user.stripeConnectOnboarded ? "#f0fdf4" : "#fefce8",
          borderRadius: 10,
          padding: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: user.stripeConnectOnboarded
                ? "#16a34a"
                : "#ca8a04",
              marginRight: 8,
            }}
          />
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              color: user.stripeConnectOnboarded ? "#16a34a" : "#ca8a04",
            }}
          >
            {user.stripeConnectOnboarded
              ? "Payments Active"
              : "Payments Not Set Up"}
          </Text>
        </View>
      </View>
    </View>
  );
}
