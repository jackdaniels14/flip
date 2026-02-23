import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { acceptTermsOfService } from "../../src/services/functions";
import { useAuthStore } from "../../src/store/auth";

const TOS_VERSION = "1.0";

export default function TermsOfServiceScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [accepting, setAccepting] = useState(false);

  const handleAccept = async () => {
    setAccepting(true);
    try {
      await acceptTermsOfService({ version: TOS_VERSION });
      Alert.alert("Terms Accepted", "You can now create listings.");
      router.back();
    } catch (e: any) {
      Alert.alert("Error", e.message || "Failed to accept terms");
    } finally {
      setAccepting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 16, color: "#2563eb" }}>Close</Text>
        </TouchableOpacity>
        <Text style={{ flex: 1, textAlign: "center", fontSize: 16, fontWeight: "700" }}>Terms of Service</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView style={{ flex: 1, padding: 20 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: "#0f172a", marginBottom: 8 }}>
          Flip Terms of Service
        </Text>
        <Text style={{ fontSize: 12, color: "#94a3b8", marginBottom: 20 }}>
          Version {TOS_VERSION} — Effective Date: February 2026
        </Text>

        <Section title="1. Acceptance of Terms">
          By accessing or using Flip ("the Platform"), you agree to be bound by these Terms of Service.
          The Platform facilitates wholesale real estate contract assignments between users. Flip is NOT
          a real estate brokerage, does not provide legal advice, and does not guarantee any transaction.
        </Section>

        <Section title="2. Eligibility">
          You must be at least 18 years old and legally able to enter into contracts in your jurisdiction.
          You are solely responsible for ensuring that your use of the Platform complies with all applicable
          federal, state, and local laws, including real estate licensing requirements.
        </Section>

        <Section title="3. Wholesale Contract Assignment">
          The Platform enables wholesalers ("Assignors") to list contracts for assignment to buyers
          ("Assignees"). By listing a contract, you represent and warrant that:{"\n\n"}
          {"\u2022"} You hold a valid, assignable purchase contract on the subject property{"\n"}
          {"\u2022"} The contract permits assignment or you have obtained necessary consent{"\n"}
          {"\u2022"} All information provided about the property and contract is accurate{"\n"}
          {"\u2022"} You have the legal right to assign the contract{"\n"}
          {"\u2022"} You comply with all state-specific regulations for wholesale real estate transactions
        </Section>

        <Section title="4. State-Specific Regulations">
          Wholesale real estate assignment is regulated differently across U.S. states. Some states require
          a real estate license, specific disclosures, or impose other restrictions on contract assignments.
          The Platform provides state-specific disclaimers as a convenience, but these DO NOT constitute legal
          advice. You are solely responsible for understanding and complying with the laws in your state.{"\n\n"}
          The Platform strongly recommends consulting a licensed real estate attorney in the applicable state
          before listing or purchasing a wholesale contract assignment.
        </Section>

        <Section title="5. Assignment Fees & Platform Fees">
          Assignors set their own assignment fees. The Platform charges a 3% platform fee on completed
          transactions, deducted from the assignment fee payment. All payments are processed through
          Stripe. The Platform does not hold, escrow, or control the actual property purchase price.
        </Section>

        <Section title="6. No Guarantee of Transaction">
          The Platform does not guarantee that any listing will result in a sale, that any buyer will complete
          a purchase, or that any contract assignment will close successfully. The Platform is not responsible
          for the underlying real estate transaction, title issues, financing, inspections, or any other
          aspect of the property purchase.
        </Section>

        <Section title="7. Dispute Resolution">
          Disputes between buyers and sellers should be resolved directly between the parties. The Platform
          may assist in mediation but is under no obligation to do so. For payment disputes, the Platform
          follows Stripe's dispute resolution process.
        </Section>

        <Section title="8. Limitation of Liability">
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, FLIP AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS
          SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES
          ARISING FROM YOUR USE OF THE PLATFORM OR ANY TRANSACTION FACILITATED THROUGH THE PLATFORM.
        </Section>

        <Section title="9. Indemnification">
          You agree to indemnify and hold harmless Flip from any claims, losses, damages, liabilities, and
          expenses (including attorneys' fees) arising from your use of the Platform, your violation of these
          Terms, or your violation of any applicable law or regulation.
        </Section>

        <Section title="10. Account Termination">
          The Platform reserves the right to suspend or terminate your account at any time for violation of
          these Terms, fraudulent activity, or any other reason at our sole discretion.
        </Section>

        <Section title="11. Modifications">
          The Platform reserves the right to modify these Terms at any time. Continued use of the Platform
          after changes constitutes acceptance of the modified Terms.
        </Section>

        <Section title="12. Governing Law">
          These Terms shall be governed by and construed in accordance with the laws of the State of Delaware,
          without regard to its conflict of laws principles.
        </Section>

        <View style={{ height: 40 }} />
      </ScrollView>

      <View style={{ padding: 16, borderTopWidth: 1, borderTopColor: "#f1f5f9" }}>
        <TouchableOpacity
          onPress={handleAccept}
          disabled={accepting}
          style={{
            backgroundColor: accepting ? "#93c5fd" : "#2563eb",
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>
            {accepting ? "Accepting..." : "I Accept These Terms"}
          </Text>
        </TouchableOpacity>
        <Text style={{ textAlign: "center", fontSize: 11, color: "#94a3b8", marginTop: 8 }}>
          By accepting, you acknowledge that you have read, understood, and agree to these terms.
        </Text>
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 15, fontWeight: "700", color: "#0f172a", marginBottom: 6 }}>
        {title}
      </Text>
      <Text style={{ fontSize: 13, color: "#475569", lineHeight: 20 }}>{children}</Text>
    </View>
  );
}
