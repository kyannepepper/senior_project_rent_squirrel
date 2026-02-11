// app/tenant_pages/sign_lease.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from "../../components/PageHeader";
import { Lease } from "../../types/models";

export default function TenantSignLeasePage() {
  const { tenantId } = useLocalSearchParams();
  const [lease, setLease] = useState<Lease | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigning, setIsSigning] = useState(false);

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

  const handleSignLease = async () => {
    if (!lease) return;

    Alert.alert(
      "Sign Lease",
      "By signing, you agree to all terms and conditions in this lease agreement. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign",
          onPress: async () => {
            setIsSigning(true);
            try {
              // Update the lease to signed
              const leasesRaw = await AsyncStorage.getItem("@leases");
              if (leasesRaw) {
                const leases: Lease[] = JSON.parse(leasesRaw);
                const updatedLeases = leases.map(l =>
                  l.id === lease.id ? { ...l, signed: true } : l
                );
                await AsyncStorage.setItem("@leases", JSON.stringify(updatedLeases));

                Alert.alert(
                  "Lease Signed!",
                  "Your lease has been signed successfully. Welcome home!",
                  [
                    {
                      text: "OK",
                      onPress: () => router.replace("/tenant_pages"),
                    },
                  ]
                );
              }
            } catch (error) {
              console.error("Error signing lease:", error);
              Alert.alert("Error", "Failed to sign lease. Please try again.");
            } finally {
              setIsSigning(false);
            }
          }
        }
      ]
    );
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
        <View style={styles.content}>
          <Text style={styles.icon}>📄</Text>
          <Text style={styles.errorTitle}>No Lease Found</Text>
          <Text style={styles.errorText}>
            No lease was found for your account. Please contact your landlord.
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

  if (lease.signed) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.icon}>✅</Text>
          <Text style={styles.successTitle}>Lease Already Signed</Text>
          <Text style={styles.successText}>
            You have already signed your lease.
          </Text>
          <Pressable
            style={styles.button}
            onPress={() => router.replace("/tenant_pages")}
          >
            <Text style={styles.buttonText}>Go to Dashboard</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
      <PageHeader title="Sign Lease"/>
  
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: "#f1f2f4" }}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={150}
        enableOnAndroid={true}
      >

      <View style={styles.leaseContainer}>
        <View style={styles.instructionCard}>
          <Text style={styles.instructionTitle}>Please Review Carefully</Text>
          <Text style={styles.instructionText}>
            Read through the entire lease agreement below. Once you're ready, click "Sign Lease" at the bottom.
          </Text>
        </View>

        <View style={styles.leaseBox}>
          <Text style={styles.leaseText}>{lease.text}</Text>
        </View>

        <View style={styles.signatureSection}>
          <Text style={styles.signatureLabel}>
            By clicking "Sign Lease" below, you electronically agree to all terms and conditions stated above.
          </Text>

          <Pressable
            style={[styles.signButton, isSigning && styles.signButtonDisabled]}
            onPress={handleSignLease}
            disabled={isSigning}
          >
            <Text style={styles.signButtonText}>
              {isSigning ? "Signing..." : "Sign Lease"}
            </Text>
          </Pressable>
        </View>
      </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f1f2f4",
    paddingBottom: 30,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 100,
  },
  icon: {
    fontSize: 64,
    marginBottom: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
    textAlign: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 30,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: '#25979dff',
    marginBottom: 12,
    textAlign: "center",
  },
  successText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 30,
  },
  button: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#fff",
  },
  backButton: {
    paddingRight: 16,
  },
  backText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    flex: 1,
  },
  leaseContainer: {
    padding: 20,
  },
  instructionCard: {
    backgroundColor: "#dbeafe",
    borderWidth: 1,
    borderColor: "#3b82f6",
    borderRadius: 5,
    padding: 16,
    marginBottom: 20,
    alignItems: "center",
  },
  instructionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  instructionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e40af",
    marginBottom: 4,
    textAlign: "center",
  },
  instructionText: {
    fontSize: 14,
    color: "#1e3a8a",
    textAlign: "center",
    lineHeight: 20,
  },
  leaseBox: {
    backgroundColor: "#fff",
    borderRadius: 5,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  leaseText: {
    fontSize: 14,
    lineHeight: 22,
    color: "#374151",
  },
  signatureSection: {
    backgroundColor: "#fff",
    borderRadius: 5,
    padding: 20,
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  signatureLabel: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 20,
    lineHeight: 20,
    textAlign: "center",
  },
  signButton: {
    backgroundColor: '#25979dff',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 5,
    alignItems: "center",
  },
  signButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  signButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});