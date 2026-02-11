// app/create_account.tsx
import PageHeader from "@/components/PageHeader";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import CreateAccountForm from "../components/CreateAccountForm";
import { useAuth } from "../context/AuthContext";
import {
  handleLandlordSubmit,
  handleMaintenanceSubmit,
  handleTenantSubmit,
} from "../utils/accountHandlers";


export default function CreateAccountPage() {
  const params = useLocalSearchParams();
  const role = params.role as string;
  const { login } = useAuth();
  
  // Pre-fill data if coming from enter_code page
  const [name, setName] = useState((params.tenantName as string) || "");
  const [number, setNumber] = useState((params.tenantNumber as string) || "");
  const [email, setEmail] = useState((params.tenantEmail as string) || "");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Store IDs from params
  const landlordId = params.landlordId as string;
  const landlordName = params.landlordName as string;
  const tenantId = params.tenantId as string;

  const onLandlordSubmit = async () => {
    await handleLandlordSubmit(name, number, email, password, setIsSubmitting, login);
  };

  const onTenantSubmit = async () => {
    await handleTenantSubmit(name, number, email, password, tenantId, setIsSubmitting, login);
  };

  const onMaintenanceSubmit = async () => {
    await handleMaintenanceSubmit(name, number, email, password, landlordId, setIsSubmitting, login);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
        {/* Fixed Header */}
        <PageHeader title="Create Account" showBackButton={true} />
    
        {/* Keyboard Avoiding Wrapper */}
        <KeyboardAwareScrollView
          style={{ flex: 1, backgroundColor: "#f1f2f4" }}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          extraScrollHeight={150}
          enableOnAndroid={true}
        >
      {/* Show landlord info */}
      {role === "landlord" && (
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Create your Account as a Landlord</Text>
          <Text style={styles.infoValue}>Instructions for how to set up your properties and add tenants will follow</Text>
        </View>
      )}

      
      {/* Show landlord info for maintenance workers */}
      {role === "maintenance" && landlordName && (
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>🔧 Maintenance Worker for:</Text>
          <Text style={styles.infoValue}>{landlordName}</Text>
        </View>
      )}

      {/* Show pre-filled notice for tenants */}
      {role === "tenant" && tenantId && (
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>✓ Account verified</Text>
          <Text style={styles.infoSubtext}>Your information has been pre-filled</Text>
        </View>
      )}

      <CreateAccountForm
        name={name}
        setName={setName}
        number={number}
        setNumber={setNumber}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
      />

      <View style={styles.buttonContainer}>
        {role === "landlord" && (
          <Pressable
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={onLandlordSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? "Creating Account..." : "Create Landlord Account"}
            </Text>
          </Pressable>
        )}

        {role === "tenant" && (
          <Pressable
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={onTenantSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? "Creating Account..." : "Create Tenant Account"}
            </Text>
          </Pressable>
        )}

        {role === "maintenance" && (
          <Pressable
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={onMaintenanceSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? "Creating Account..." : "Create Maintenance Account"}
            </Text>
          </Pressable>
        )}
      </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f2f4",
  },
  buttonContainer: {
    padding: 20,
    paddingTop: 0,
  },
  submitButton: {
    backgroundColor: '#25979dff',
    padding: 16,
    borderRadius: 5,
    alignItems: "center",
  },
  submitButtonDisabled: {
    backgroundColor: '#a39cb3ff',
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  infoCard: {
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: '#25979dff',
    borderRadius: 5,
    padding: 16,
    marginHorizontal: 20,
    marginTop: 20,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: '#25979dff',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  infoSubtext: {
    fontSize: 14,
    color: "#6b7280",
  },
});