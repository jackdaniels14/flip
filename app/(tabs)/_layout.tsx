import { Tabs } from "expo-router";
import { View } from "react-native";
import { Sidebar } from "../../src/components/layout/Sidebar";
import { InfoPanel } from "../../src/components/layout/InfoPanel";

export default function TabsLayout() {
  return (
    <View style={{ flex: 1, flexDirection: "row" }}>
      <Sidebar />
      <View style={{ flex: 1 }}>
        <Tabs
          screenOptions={{
            headerShown: false,
            tabBarStyle: { display: "none", height: 0 },
          }}
        >
          <Tabs.Screen name="index" />
          <Tabs.Screen name="search" />
          <Tabs.Screen name="create" />
          <Tabs.Screen name="messages" />
          <Tabs.Screen name="notifications" />
          <Tabs.Screen name="profile" />
        </Tabs>
      </View>
      <InfoPanel />
    </View>
  );
}
