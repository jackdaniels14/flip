import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function PrivacyPolicyScreen() {
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#f1f5f9" }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ fontSize: 16, color: "#2563eb" }}>Close</Text>
        </TouchableOpacity>
        <Text style={{ flex: 1, textAlign: "center", fontSize: 16, fontWeight: "700" }}>Privacy Policy</Text>
        <View style={{ width: 50 }} />
      </View>

      <ScrollView style={{ flex: 1, padding: 20 }}>
        <Text style={{ fontSize: 22, fontWeight: "800", color: "#0f172a", marginBottom: 8 }}>
          Flip Privacy Policy
        </Text>
        <Text style={{ fontSize: 12, color: "#94a3b8", marginBottom: 20 }}>
          Effective Date: February 2026
        </Text>

        <Section title="1. Information We Collect">
          We collect information you provide directly: name, email, phone number, location preferences,
          property listings, contract documents, and payment information. We also collect usage data
          including device information, IP addresses, and interaction patterns.
        </Section>

        <Section title="2. How We Use Your Information">
          We use your information to:{"\n\n"}
          {"\u2022"} Operate and maintain the Platform{"\n"}
          {"\u2022"} Process transactions and payments{"\n"}
          {"\u2022"} Send notifications about listings, offers, and messages{"\n"}
          {"\u2022"} Verify identity and prevent fraud{"\n"}
          {"\u2022"} Improve our services{"\n"}
          {"\u2022"} Comply with legal obligations
        </Section>

        <Section title="3. Information Sharing">
          We share information with:{"\n\n"}
          {"\u2022"} Other users as necessary for transactions (e.g., buyer sees seller contact info after accepted offer){"\n"}
          {"\u2022"} Stripe for payment processing{"\n"}
          {"\u2022"} Service providers who assist in operating the Platform{"\n"}
          {"\u2022"} Law enforcement when required by law
        </Section>

        <Section title="4. Contract Documents">
          Contract documents you upload are stored securely and are only accessible to you and buyers
          whose offers you accept. We do not share contract documents with other users or third parties
          except as required by law.
        </Section>

        <Section title="5. Data Security">
          We implement industry-standard security measures including encryption in transit and at rest.
          However, no system is completely secure, and we cannot guarantee absolute security.
        </Section>

        <Section title="6. Your Rights">
          You may request access to, correction of, or deletion of your personal data by contacting us.
          You may opt out of marketing communications at any time through your notification preferences.
        </Section>

        <Section title="7. Data Retention">
          We retain your data for as long as your account is active or as needed to provide services.
          Transaction records are retained for legal and compliance purposes.
        </Section>

        <Section title="8. Contact">
          For privacy-related questions, contact us at privacy@flipapp.com.
        </Section>

        <View style={{ height: 40 }} />
      </ScrollView>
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
