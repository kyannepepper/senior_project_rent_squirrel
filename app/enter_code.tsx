// app/enter_code.tsx
import PageHeader from "@/components/PageHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Landlord, Tenant } from "../types/models";

export default function EnterCodePage() {
  const { role } = useLocalSearchParams();
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerifyCode = async () => {
    if (!code.trim()) {
      Alert.alert("Error", "Please enter a code");
      return;
    }

    setIsVerifying(true);

    try {
      if (role === "maintenance") {
        // Verify it's a valid landlord ID
        const landlordsRaw = await AsyncStorage.getItem("@landlords");
        console.log(landlordsRaw)
        if (landlordsRaw) {
          const landlords: Landlord[] = JSON.parse(landlordsRaw);
          const landlord = landlords.find(l => l.landlordId === code.trim());
          
          if (landlord) {
            // Valid landlord code - go to create account with landlord ID
            router.push({
              pathname: "/create_account",
              params: { 
                role: "maintenance",
                landlordId: code.trim(),
                landlordName: landlord.name
              }
            });
          } else {
            Alert.alert("Invalid Code", "This landlord code is not valid. Please check and try again.");
          }
        } else {
          Alert.alert("Invalid Code", "No landlords found. Please contact your landlord.");
        }
      } else if (role === "tenant") {
        // Verify it's a valid tenant ID
        const tenantsRaw = await AsyncStorage.getItem("@tenants");
        if (tenantsRaw) {
          const tenants: Tenant[] = JSON.parse(tenantsRaw);
          const tenant = tenants.find(t => t.tenantId === code.trim());
          
          if (tenant) {
            // Valid tenant code - go to create account with tenant info pre-filled
            router.push({
              pathname: "/create_account",
              params: { 
                role: "tenant",
                tenantId: code.trim(),
                tenantName: tenant.name,
                tenantNumber: tenant.number,
                tenantEmail: tenant.email
              }
            });
          } else {
            Alert.alert("Invalid Code", "This tenant code is not valid. Please check and try again.");
          }
        } else {
          Alert.alert("Invalid Code", "No tenants found. Please contact your landlord.");
        }
      }
    } catch (error) {
      console.error("Error verifying code:", error);
      Alert.alert("Error", "Failed to verify code. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <View style={styles.container}>
      <PageHeader title="Enter Code" showBackButton={true} />

      <View style={styles.content}>
        <Text style={styles.icon}>🔑</Text>
        <Text style={styles.title}>Enter Your Code</Text>
        <Text style={styles.subtitle}>
          {role === "maintenance" 
            ? "Enter the landlord code provided to you"
            : "Enter the tenant code provided by your landlord"}
        </Text>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={code}
            onChangeText={setCode}
            placeholder="Enter code here"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        <Pressable
          style={[styles.verifyButton, isVerifying && styles.verifyButtonDisabled]}
          onPress={handleVerifyCode}
          disabled={isVerifying}
        >
          <Text style={styles.verifyButtonText}>
            {isVerifying ? "Verifying..." : "Verify Code"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f2f4",
    paddingBottom: 100,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#fff",
  },
  backButton: {
    alignSelf: "flex-start",
  },
  backText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    fontSize: 64,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
    marginBottom: 40,
    textAlign: "center",
    lineHeight: 24,
  },
  inputContainer: {
    width: "100%",
    marginBottom: 24,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 5,
    padding: 16,
    fontSize: 18,
    textAlign: "center",
  },
  verifyButton: {
    backgroundColor: '#25979dff',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 5,
    width: "100%",
    alignItems: "center",
  },
  verifyButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  verifyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});