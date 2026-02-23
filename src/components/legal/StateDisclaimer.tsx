import { View, Text } from "react-native";

interface StateDisclaimerData {
  stateName: string;
  licenseRequired: boolean;
  licenseDetails: string;
  disclosureRequired: boolean;
  disclosureText: string;
  restrictions: string[];
  warnings: string[];
  riskLevel: "low" | "medium" | "high";
}

interface Props {
  disclaimer: StateDisclaimerData;
}

const riskColors = {
  low: { bg: "#f0fdf4", border: "#bbf7d0", text: "#166534", label: "Low Risk" },
  medium: { bg: "#fffbeb", border: "#fde68a", text: "#92400e", label: "Medium Risk" },
  high: { bg: "#fef2f2", border: "#fecaca", text: "#991b1b", label: "High Risk" },
};

export function StateDisclaimer({ disclaimer }: Props) {
  const colors = riskColors[disclaimer.riskLevel];

  return (
    <View
      style={{
        backgroundColor: colors.bg,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
        <Text style={{ fontSize: 14, fontWeight: "700", color: colors.text, flex: 1 }}>
          {disclaimer.stateName} — Wholesale Assignment
        </Text>
        <View
          style={{
            backgroundColor: colors.border,
            borderRadius: 6,
            paddingHorizontal: 8,
            paddingVertical: 2,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: "700", color: colors.text }}>
            {colors.label.toUpperCase()}
          </Text>
        </View>
      </View>

      {disclaimer.licenseRequired && (
        <View style={{ marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: colors.text, marginBottom: 2 }}>
            License Required
          </Text>
          <Text style={{ fontSize: 12, color: colors.text, lineHeight: 18 }}>
            {disclaimer.licenseDetails}
          </Text>
        </View>
      )}

      {disclaimer.disclosureRequired && (
        <View style={{ marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: colors.text, marginBottom: 2 }}>
            Disclosure Required
          </Text>
          <Text style={{ fontSize: 12, color: colors.text, lineHeight: 18 }}>
            {disclaimer.disclosureText}
          </Text>
        </View>
      )}

      {disclaimer.restrictions.length > 0 && (
        <View style={{ marginBottom: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: "600", color: colors.text, marginBottom: 4 }}>
            Restrictions
          </Text>
          {disclaimer.restrictions.map((r, i) => (
            <Text key={i} style={{ fontSize: 12, color: colors.text, lineHeight: 18, marginBottom: 2 }}>
              {"\u2022"} {r}
            </Text>
          ))}
        </View>
      )}

      {disclaimer.warnings.length > 0 &&
        disclaimer.warnings.map((w, i) => (
          <Text
            key={i}
            style={{
              fontSize: 12,
              fontWeight: "600",
              color: colors.text,
              lineHeight: 18,
              marginTop: 4,
            }}
          >
            {w}
          </Text>
        ))}
    </View>
  );
}
