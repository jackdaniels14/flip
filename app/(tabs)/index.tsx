import { useAuthStore } from "../../src/store/auth";
import {
  WholesalerDashboard,
  FlipperDashboard,
  AgentDashboard,
  RoleSelectionModal,
} from "../../src/components/dashboard";

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);

  if (user && !user.userType) {
    return <RoleSelectionModal />;
  }

  switch (user?.userType) {
    case "wholesaler":
      return <WholesalerDashboard />;
    case "flipper":
      return <FlipperDashboard />;
    case "agent":
      return <AgentDashboard />;
    default:
      return <FlipperDashboard />;
  }
}
