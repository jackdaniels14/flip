import { FlatList, View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { getUserTransactions } from "../../../src/services/firestore";
import { useAuthStore } from "../../../src/store/auth";
import { Loading, EmptyState, Badge } from "../../../src/components/common";
import { Transaction, TransactionStatus } from "../../../src/types";

const STATUS_BADGES: Record<TransactionStatus, { label: string; variant: "primary" | "success" | "warning" | "danger" | "neutral" }> = {
  pending_payment: { label: "Pending Payment", variant: "warning" },
  payment_received: { label: "Payment Received", variant: "primary" },
  assignment_pending: { label: "Sign Assignment", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  disputed: { label: "Disputed", variant: "danger" },
  refunded: { label: "Refunded", variant: "neutral" },
};

function TransactionCard({ transaction, userId }: { transaction: Transaction; userId: string }) {
  const router = useRouter();
  const isBuyer = transaction.buyerId === userId;
  const badge = STATUS_BADGES[transaction.status];

  const handlePress = () => {
    if (transaction.status === "assignment_pending") {
      router.push(`/assignment/${transaction.id}`);
    } else if (transaction.status === "completed") {
      // Check if user already left a review
      const hasReviewed = isBuyer ? !!transaction.buyerReviewId : !!transaction.sellerReviewId;
      if (!hasReviewed) {
        router.push(`/review/${transaction.id}`);
      } else {
        router.push(`/assignment/${transaction.id}`);
      }
    } else {
      router.push(`/assignment/${transaction.id}`);
    }
  };

  const getActionHint = (): string | null => {
    switch (transaction.status) {
      case "assignment_pending":
        return "Tap to sign the assignment agreement";
      case "completed":
        const hasReviewed = isBuyer ? !!transaction.buyerReviewId : !!transaction.sellerReviewId;
        return hasReviewed ? "Assignment complete" : "Tap to leave a review";
      case "pending_payment":
        return isBuyer ? "Waiting for payment to process" : "Buyer is completing payment";
      default:
        return null;
    }
  };

  const actionHint = getActionHint();

  return (
    <TouchableOpacity
      onPress={handlePress}
      className="bg-white rounded-xl border border-dark-100 p-4 mb-3"
      activeOpacity={0.7}
    >
      <View className="flex-row justify-between items-start mb-2">
        <Text className="text-dark-900 font-semibold flex-1 mr-2" numberOfLines={1}>
          {transaction.listingTitle}
        </Text>
        <Badge label={badge.label} variant={badge.variant} />
      </View>
      <Text className="text-dark-500 text-sm mb-2">
        {isBuyer ? `Seller: ${transaction.sellerDisplayName}` : `Buyer: ${transaction.buyerDisplayName}`}
      </Text>
      <View className="flex-row justify-between items-center">
        <Text className="text-dark-900 font-bold text-lg">
          ${transaction.totalAmount.toLocaleString()}
        </Text>
        {transaction.status === "assignment_pending" && (
          <View className="bg-primary-50 rounded-full px-3 py-1">
            <Text className="text-primary-600 text-xs font-semibold">Sign Now</Text>
          </View>
        )}
      </View>
      {actionHint && (
        <Text className="text-dark-400 text-xs mt-2">{actionHint}</Text>
      )}
    </TouchableOpacity>
  );
}

export default function TransactionsScreen() {
  const user = useAuthStore((s) => s.user);
  const { data: transactions, isLoading } = useQuery({
    queryKey: ["transactions", user?.id],
    queryFn: () => getUserTransactions(user!.id),
    enabled: !!user,
  });

  if (isLoading) return <Loading fullScreen />;

  return (
    <View className="flex-1 bg-dark-50">
      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionCard transaction={item} userId={user!.id} />
        )}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <EmptyState
            icon="💰"
            title="No Transactions"
            message="Completed deals will appear here"
          />
        }
      />
    </View>
  );
}
