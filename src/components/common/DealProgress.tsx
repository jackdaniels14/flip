import { View, Text } from "react-native";

type DealStep = "offer" | "payment" | "signing" | "complete";

const STEPS: { key: DealStep; label: string }[] = [
  { key: "offer", label: "Offer" },
  { key: "payment", label: "Payment" },
  { key: "signing", label: "Signing" },
  { key: "complete", label: "Complete" },
];

interface DealProgressProps {
  currentStep: DealStep;
}

export function DealProgress({ currentStep }: DealProgressProps) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <View className="flex-row items-center px-4 py-3">
      {STEPS.map((step, i) => {
        const isActive = i === currentIndex;
        const isDone = i < currentIndex;

        return (
          <View key={step.key} className="flex-1 flex-row items-center">
            {/* Step circle */}
            <View className="items-center flex-1">
              <View
                className={`w-8 h-8 rounded-full items-center justify-center ${
                  isDone
                    ? "bg-green-500"
                    : isActive
                    ? "bg-primary-600"
                    : "bg-dark-200"
                }`}
              >
                <Text
                  className={`text-xs font-bold ${
                    isDone || isActive ? "text-white" : "text-dark-500"
                  }`}
                >
                  {isDone ? "\u2713" : i + 1}
                </Text>
              </View>
              <Text
                className={`text-xs mt-1 ${
                  isActive
                    ? "text-primary-600 font-semibold"
                    : isDone
                    ? "text-green-600 font-medium"
                    : "text-dark-400"
                }`}
              >
                {step.label}
              </Text>
            </View>

            {/* Connector line (not after last) */}
            {i < STEPS.length - 1 && (
              <View
                className={`h-0.5 flex-1 -mt-4 ${
                  i < currentIndex ? "bg-green-500" : "bg-dark-200"
                }`}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}
