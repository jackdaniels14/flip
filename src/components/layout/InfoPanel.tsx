import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useSegments } from "expo-router";
import { useInfoPanelStore } from "../../store/infoPanel";
import { useAuthStore } from "../../store/auth";
import { DealAnalysisPanel } from "./panels/DealAnalysisPanel";
import { MarketOverviewPanel } from "./panels/MarketOverviewPanel";
import { ProfileStatsPanel } from "./panels/ProfileStatsPanel";
import { MessageContextPanel } from "./panels/MessageContextPanel";

export function InfoPanel() {
  const segments = useSegments();
  const { selectedListing, hoveredListing, collapsed, toggleCollapsed } = useInfoPanelStore();
  const userType = useAuthStore((s) => s.user?.userType);
  const activeListing = selectedListing || hoveredListing;

  if (collapsed) {
    return (
      <TouchableOpacity
        onPress={toggleCollapsed}
        style={{
          width: 32,
          backgroundColor: "#fff",
          borderLeftWidth: 1,
          borderLeftColor: "#e2e8f0",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: "#94a3b8", fontSize: 16 }}>{"\u25C0"}</Text>
      </TouchableOpacity>
    );
  }

  const activeSegment = (segments as string[])[1] || "index";

  const renderContent = () => {
    if (activeListing) {
      return <DealAnalysisPanel listing={activeListing} />;
    }

    if (activeSegment === "profile") {
      return <ProfileStatsPanel />;
    }
    if (activeSegment === "messages") {
      return <MessageContextPanel />;
    }

    // Home, Search, Create - show market overview
    return <MarketOverviewPanel />;
  };

  const panelTitle = activeListing
    ? "Deal Analysis"
    : activeSegment === "profile"
    ? "Portfolio"
    : activeSegment === "messages"
    ? "Messages"
    : userType === "wholesaler"
    ? "Seller Analytics"
    : userType === "agent"
    ? "Client Analytics"
    : "Market Analytics";

  return (
    <View
      style={{
        width: 400,
        backgroundColor: "#fff",
        borderLeftWidth: 1,
        borderLeftColor: "#e2e8f0",
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderBottomWidth: 1,
          borderBottomColor: "#f1f5f9",
        }}
      >
        <Text style={{ fontSize: 14, fontWeight: "700", color: "#0f172a" }}>
          {panelTitle}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {activeListing && (
            <TouchableOpacity
              onPress={() => {
                useInfoPanelStore.getState().setSelectedListing(null);
                useInfoPanelStore.getState().setHoveredListing(null);
              }}
              style={{ marginRight: 12 }}
            >
              <Text style={{ fontSize: 12, color: "#2563eb", fontWeight: "600" }}>
                Clear
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={toggleCollapsed}>
            <Text style={{ color: "#94a3b8", fontSize: 16 }}>{"\u25B6"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {renderContent()}
      </ScrollView>
    </View>
  );
}
