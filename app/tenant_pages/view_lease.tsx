// app/tenant_pages/view_lease.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from "../../components/PageHeader";
import { Lease } from "../../types/models";

export default function ViewLeasePage() {
  const { tenantId } = useLocalSearchParams();
  const [lease, setLease] = useState<Lease | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLease();
  }, []);

  const loadLease = async () => {
    try {
      const leasesRaw = await AsyncStorage.getItem("@leases");
      if (leasesRaw) {
        const leases: Lease[] = JSON.parse(leasesRaw);
        const tenantLease = leases.find(l => l.tenantId === tenantId);
        setLease(tenantLease || null);
      }
    } catch (error) {
      console.error("Error loading lease:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading lease...</Text>
      </View>
    );
  }

  if (!lease) {
    return (
      <View style={styles.container}>
        <PageHeader title="Lease"/>
        <View style={styles.content}>
          <Image style={styles.icon} source={require('../../assets/images/contract.png')} />
          <Text style={styles.errorTitle}>No Lease Found</Text>
          <Text style={styles.errorText}>
            No lease was found for your account.
          </Text>
          <Pressable
            style={styles.button}
            onPress={() => router.back()}
          >
            <Text style={styles.buttonText}>Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
      <PageHeader title="Lease"/>

      <KeyboardAwareScrollView
          style={{ flex: 1, backgroundColor: "#f1f2f4" }}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          extraScrollHeight={150}
          enableOnAndroid={true}
      >

      <View style={styles.content}>
        <View style={styles.leaseCard}>
          <View style={styles.statusBadge}>
            <Text style={styles.statusBadgeText}>✓ Signed</Text>
          </View>

          <View style={styles.leaseContent}>
            <Text style={styles.leaseText}>{lease.text}</Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>This lease has been signed and is now active.</Text>
          </View>
        </View>
      </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f1f2f4",
    paddingBottom: 20,
  },
  header: {
    backgroundColor: "#fff",
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginTop: 12,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  leaseCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  statusBadge: {
    backgroundColor: "#dcfce7",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 16,
  },
  statusBadgeText: {
    color: "#166534",
    fontSize: 14,
    fontWeight: "600",
  },
  leaseContent: {
    marginVertical: 16,
  },
  leaseText: {
    fontSize: 15,
    lineHeight: 24,
    color: "#374151",
    fontFamily: "Menlo",
  },
  footer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e5e7eb",
  },
  footerText: {
    fontSize: 13,
    color: "#6b7280",
    fontStyle: "italic",
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
    textAlign: "center",
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 16,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 50,
  },
});
