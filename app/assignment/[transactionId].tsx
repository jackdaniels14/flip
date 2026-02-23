import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useAuthStore } from "../../src/store/auth";
import {
  signAssignment as signAssignmentFn,
  getAssignmentAgreement,
} from "../../src/services/functions";
import { Loading, DealProgress } from "../../src/components/common";

export default function AssignmentScreen() {
  const { transactionId } = useLocalSearchParams<{ transactionId: string }>();
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(true);
  const [signing, setSigning] = useState(false);
  const [agreement, setAgreement] = useState<{
    html: string;
    sellerSigned: boolean;
    buyerSigned: boolean;
    status: string;
  } | null>(null);

  useEffect(() => {
    loadAgreement();
  }, [transactionId]);

  const loadAgreement = async () => {
    try {
      setLoading(true);
      const result = await getAssignmentAgreement({ transactionId });
      setAgreement(result.data as any);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to load agreement");
    } finally {
      setLoading(false);
    }
  };

  const handleSign = async () => {
    Alert.alert(
      "Sign Agreement",
      "By signing, you acknowledge and agree to all terms of this assignment. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign",
          onPress: async () => {
            setSigning(true);
            try {
              const result = await signAssignmentFn({ transactionId });
              const data = result.data as { success: boolean; bothSigned: boolean };
              if (data.bothSigned) {
                Alert.alert(
                  "Assignment Complete!",
                  "Both parties have signed. The contract has been successfully assigned.",
                  [{ text: "Done", onPress: () => router.back() }]
                );
              } else {
                Alert.alert(
                  "Signed!",
                  "Your signature has been recorded. We'll notify you when the other party signs."
                );
                await loadAgreement();
              }
            } catch (e: any) {
              Alert.alert("Error", e.message || "Failed to sign");
            } finally {
              setSigning(false);
            }
          },
        },
      ]
    );
  };

  if (loading) return <Loading fullScreen />;

  if (!agreement) {
    return (
      <>
        <Stack.Screen options={{ title: "Assignment", headerShown: true }} />
        <View className="flex-1 bg-white justify-center items-center px-6">
          <Text className="text-dark-500 text-base">Agreement not available</Text>
        </View>
      </>
    );
  }

  const isCompleted = agreement.status === "completed";
  const isSeller = currentUser?.id !== undefined; // determined by backend
  const alreadySigned = agreement.sellerSigned && agreement.buyerSigned;

  return (
    <>
      <Stack.Screen options={{ title: "Assignment Agreement", headerShown: true }} />
      <View className="flex-1 bg-white">
        {/* Progress tracker */}
        <DealProgress currentStep={isCompleted ? "complete" : "signing"} />

        {/* Status Banner */}
        <View
          className={`px-4 py-3 ${isCompleted ? "bg-green-50" : "bg-amber-50"}`}
        >
          <Text
            className={`text-center text-sm font-semibold ${
              isCompleted ? "text-green-800" : "text-amber-800"
            }`}
          >
            {isCompleted
              ? "Assignment Complete — Both parties have signed"
              : agreement.sellerSigned && agreement.buyerSigned
              ? "Both signed"
              : agreement.sellerSigned
              ? "Seller signed — Waiting for buyer"
              : agreement.buyerSigned
              ? "Buyer signed — Waiting for seller"
              : "Both parties need to sign"}
          </Text>
        </View>

        {/* Signature Status Cards */}
        <View className="flex-row px-4 py-3 gap-3">
          <View
            className={`flex-1 rounded-xl p-3 items-center ${
              agreement.sellerSigned ? "bg-green-50" : "bg-dark-50"
            }`}
          >
            <Text className="text-xl mb-1">
              {agreement.sellerSigned ? "\u2705" : "\u23F3"}
            </Text>
            <Text className="text-xs font-semibold text-dark-900">
              Seller (Assignor)
            </Text>
            <Text
              className={`text-xs ${
                agreement.sellerSigned ? "text-green-600" : "text-dark-400"
              }`}
            >
              {agreement.sellerSigned ? "Signed" : "Pending"}
            </Text>
          </View>
          <View
            className={`flex-1 rounded-xl p-3 items-center ${
              agreement.buyerSigned ? "bg-green-50" : "bg-dark-50"
            }`}
          >
            <Text className="text-xl mb-1">
              {agreement.buyerSigned ? "\u2705" : "\u23F3"}
            </Text>
            <Text className="text-xs font-semibold text-dark-900">
              Buyer (Assignee)
            </Text>
            <Text
              className={`text-xs ${
                agreement.buyerSigned ? "text-green-600" : "text-dark-400"
              }`}
            >
              {agreement.buyerSigned ? "Signed" : "Pending"}
            </Text>
          </View>
        </View>

        {/* Agreement Content */}
        <ScrollView className="flex-1 px-4" contentContainerStyle={{ paddingBottom: 24 }}>
          <View className="bg-dark-50 rounded-xl p-4 mb-4">
            <Text className="text-xs text-dark-400 mb-2 uppercase tracking-wider">
              Agreement Preview
            </Text>
            <Text className="text-base font-bold text-dark-900 text-center mb-1">
              ASSIGNMENT AND ASSUMPTION OF CONTRACT
            </Text>
            <Text className="text-xs text-dark-500 text-center mb-4">
              For the Purchase and Sale of Real Property
            </Text>
            <Text className="text-xs text-dark-600 leading-5">
              By signing this agreement, the Assignor transfers all rights and obligations
              under the original purchase contract to the Assignee. The Assignee assumes
              responsibility for closing the property purchase at the original contract
              price plus the assignment fee.
            </Text>
          </View>

          <View className="bg-blue-50 rounded-xl p-4 mb-4">
            <Text className="text-xs font-semibold text-blue-800 mb-1">
              What happens after both parties sign?
            </Text>
            <Text className="text-xs text-blue-700 leading-5">
              The contract assignment will be marked as complete. The buyer takes over
              the original purchase contract and is responsible for closing with the
              title company. Funds are released to the seller.
            </Text>
          </View>

          <View className="bg-amber-50 rounded-xl p-4">
            <Text className="text-xs font-semibold text-amber-800 mb-1">
              Legal Notice
            </Text>
            <Text className="text-xs text-amber-700 leading-4">
              This document is generated by Flip as a convenience and does not constitute
              legal advice. Both parties are advised to consult with a licensed real estate
              attorney before executing this assignment.
            </Text>
          </View>
        </ScrollView>

        {/* Sign Button */}
        {!isCompleted && (
          <View className="px-4 py-4 border-t border-dark-100">
            <TouchableOpacity
              onPress={handleSign}
              disabled={signing}
              className={`rounded-xl py-3.5 items-center ${
                signing ? "bg-primary-300" : "bg-primary-600"
              }`}
            >
              <Text className="text-white text-base font-bold">
                {signing ? "Signing..." : "Sign Assignment Agreement"}
              </Text>
            </TouchableOpacity>
            <Text className="text-center text-xs text-dark-400 mt-2">
              By signing, you acknowledge and agree to the terms above
            </Text>
          </View>
        )}

        {/* Completed state */}
        {isCompleted && (
          <View className="px-4 py-4 border-t border-dark-100">
            <TouchableOpacity
              onPress={() => router.back()}
              className="rounded-xl py-3.5 items-center bg-green-600"
            >
              <Text className="text-white text-base font-bold">Done</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </>
  );
}
