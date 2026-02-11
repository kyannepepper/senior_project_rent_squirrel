// app/landlord_pages/application_details.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { Application, Property } from "../../types/models";
import { acceptApplication, rejectApplication } from "../../utils/applicationHandlers";

export default function ApplicationDetailsPage() {
  const { currentUser } = useAuth();
  const { applicationId } = useLocalSearchParams();
  const [application, setApplication] = useState<Application | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadApplication();
  }, []);

  const loadApplication = async () => {
    try {
      const applicationsRaw = await AsyncStorage.getItem("@applications");
      if (applicationsRaw) {
        const applications: Application[] = JSON.parse(applicationsRaw);
        const app = applications.find(a => a.id === applicationId);
        setApplication(app || null);

        if (app) {
          // Load property details
          const propertiesRaw = await AsyncStorage.getItem("@properties");
          if (propertiesRaw) {
            const properties: Property[] = JSON.parse(propertiesRaw);
            const prop = properties.find(p => p.propertyId === app.propertyId);
            setProperty(prop || null);
          }
        }
      }
    } catch (error) {
      console.error("Error loading application:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateTenantCode = (): string => {
    return Math.floor(10000 + Math.random() * 90000).toString();
  };

  const handleAccept = async () => {
    await acceptApplication(application, property, currentUser?.userId, setIsProcessing);
  };

  const handleReject = async () => {
    await rejectApplication(application, applicationId, setIsProcessing);
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!application) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Application not found</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
                                       
      <PageHeader title="Application Details"/>

      <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: "#f1f2f4" }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      extraScrollHeight={150}
      enableOnAndroid={true}
          >

      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Applicant Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name:</Text>
            <Text style={styles.infoValue}>{application.name}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email:</Text>
            <Text style={styles.infoValue}>{application.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{application.number}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Move-in Date:</Text>
            <Text style={styles.infoValue}>{application.moveInDate}</Text>
          </View>
        </View>

        {property && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Property</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Name:</Text>
              <Text style={styles.infoValue}>{property.name}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Address:</Text>
              <Text style={styles.infoValue}>{property.address}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Rent:</Text>
              <Text style={styles.infoValue}>${property.rent}/month</Text>
            </View>
          </View>
        )}

        {application.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes</Text>
            <Text style={styles.notesText}>{application.notes}</Text>
          </View>
        )}

        <View style={styles.actions}>
          <Pressable
            style={[styles.acceptButton, isProcessing && styles.buttonDisabled]}
            onPress={handleAccept}
            disabled={isProcessing}
          >
            <Text style={styles.acceptButtonText}>
              {isProcessing ? "Processing..." : "Accept Application"}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.rejectButton, isProcessing && styles.buttonDisabled]}
            onPress={handleReject}
            disabled={isProcessing}
          >
            <Text style={styles.rejectButtonText}>
              {isProcessing ? "Processing..." : "Reject Application"}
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
  content: {
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 100,
  },
  errorText: {
    fontSize: 16,
    color: "#ef4444",
    textAlign: "center",
    marginTop: 100,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 5,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
    width: 100,
  },
  infoValue: {
    fontSize: 14,
    color: "#111827",
    flex: 1,
  },
  notesText: {
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
  },
  actions: {
    marginTop: 20,
    gap: 12,
  },
  acceptButton: {
    backgroundColor: '#25979dff',
    paddingVertical: 16,
    borderRadius: 5,
    alignItems: "center",
  },
  acceptButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  rejectButton: {
    backgroundColor: "#ef4444",
    paddingVertical: 16,
    borderRadius: 5,
    alignItems: "center",
  },
  rejectButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});