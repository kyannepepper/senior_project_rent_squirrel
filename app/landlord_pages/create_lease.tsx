// app/landlord_pages/create_lease.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from "../../components/PageHeader";
import { Property, Tenant } from "../../types/models";
import { getDefaultLeaseTemplate, saveLease } from "../../utils/leaseHandlers";

export default function CreateLeasePage() {
  const { tenantId, propertyId } = useLocalSearchParams();
  const [leaseText, setLeaseText] = useState("");
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load tenant
      const tenantsRaw = await AsyncStorage.getItem("@tenants");
      let foundTenant: Tenant | null = null;
      if (tenantsRaw) {
        const tenants: Tenant[] = JSON.parse(tenantsRaw);
        foundTenant = tenants.find(t => t.tenantId === tenantId) || null;
        setTenant(foundTenant);
      }

      // Load property
      const propertiesRaw = await AsyncStorage.getItem("@properties");
      let foundProperty: Property | null = null;
      if (propertiesRaw) {
        const properties: Property[] = JSON.parse(propertiesRaw);
        foundProperty = properties.find(p => p.propertyId === propertyId) || null;
        setProperty(foundProperty);
      }

      // Set default lease template
      setLeaseText(getDefaultLeaseTemplate(foundTenant, foundProperty));
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveLease = async () => {
    await saveLease(leaseText, tenantId, tenant, setIsSaving);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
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

      {tenant && (
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Lease for:</Text>
          <Text style={styles.infoName}>{tenant.name}</Text>
          {property && (
            <Text style={styles.infoProperty}>{property.name}</Text>
          )}
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.label}>Lease Agreement *</Text>
        <Text style={styles.hint}>
          Edit the lease terms below or use the default template
        </Text>
        <TextInput
          style={styles.textArea}
          value={leaseText}
          onChangeText={setLeaseText}
          placeholder="Enter lease terms..."
          multiline
          numberOfLines={20}
          textAlignVertical="top"
        />

        <Pressable
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSaveLease}
          disabled={isSaving}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? "Creating Lease..." : "Create Lease"}
          </Text>
        </Pressable>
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
  title: {
    fontSize: 20,
    fontWeight: "700",
    flex: 1,
  },
  infoCard: {
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: '#25979dff',
    padding: 16,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 5,
  },
  infoTitle: {
    fontSize: 14,
    color: '#25979dff',
    fontWeight: "600",
    marginBottom: 4,
  },
  infoName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  infoProperty: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
  },
  content: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#111827",
  },
  hint: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 5,
    padding: 12,
    fontSize: 14,
    minHeight: 400,
    fontFamily: "monospace",
    lineHeight: 20,
  },
  saveButton: {
    backgroundColor: '#25979dff',
    padding: 16,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 20,
  },
  saveButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 100,
  },
});