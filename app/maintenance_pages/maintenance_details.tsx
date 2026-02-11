import PageHeader from "@/components/PageHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useAuth } from "../../context/AuthContext";
import {
  MaintenanceRequest,
  MaintenanceWorker,
  Property,
  Tenant,
} from "../../types/models";


export default function MaintenanceWorkerDetailsScreen() {
  const { currentUser } = useAuth();
  const { requestId } = useLocalSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [maintenanceRequest, setMaintenanceRequest] =
    useState<MaintenanceRequest | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);

      // Get current maintenance worker
      const workersRaw = await AsyncStorage.getItem("@maintenance_workers");
      if (workersRaw && currentUser?.userId) {
        const workers = JSON.parse(workersRaw);
        const currentWorker = workers.find(
          (w: MaintenanceWorker) => w.maintenanceId === currentUser.userId
        );

        if (currentWorker && currentWorker.maintenanceRequestsAssignedTo) {
          // Find the request in the worker's assigned list
          const request = currentWorker.maintenanceRequestsAssignedTo.find(
            (r: MaintenanceRequest) => r.id === requestId
          );

          if (request) {
            setMaintenanceRequest(request);

            // Load property details
            const propertiesRaw = await AsyncStorage.getItem("@properties");
            if (propertiesRaw) {
              const properties: Property[] = JSON.parse(propertiesRaw);
              const prop = properties.find(p => p.propertyId === request.propertyId);
              setProperty(prop || null);
            }

            // Load tenant details
            const tenantsRaw = await AsyncStorage.getItem("@tenants");
            if (tenantsRaw) {
              const tenants: Tenant[] = JSON.parse(tenantsRaw);
              const ten = tenants.find(t => t.tenantId === request.tenantId);
              setTenant(ten || null);
            }
          }
        }
      }
    } catch (error) {
      console.error("Error loading maintenance request:", error);
      Alert.alert("Error", "Failed to load maintenance request");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsDone = async () => {
    if (!maintenanceRequest) return;

    Alert.alert(
      "Mark as Completed",
      "Are you sure you want to mark this maintenance request as completed?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Mark as Done",
          onPress: async () => {
            setIsSaving(true);
            try {
              // Update the request in the main maintenance requests list
              const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
              if (requestsRaw) {
                const requests: MaintenanceRequest[] = JSON.parse(requestsRaw);
                const updatedRequests = requests.map(r =>
                  r.id === maintenanceRequest.id
                    ? { ...r, status: "completed" as const }
                    : r
                );
                await AsyncStorage.setItem(
                  "@maintenanceRequests",
                  JSON.stringify(updatedRequests)
                );
              }

              // Update the request in the worker's assigned list
              const workersRaw = await AsyncStorage.getItem("@maintenance_workers");
              if (workersRaw && currentUser?.userId) {
                const workers: MaintenanceWorker[] = JSON.parse(workersRaw);
                const updatedWorkers = workers.map(w => {
                  if (w.maintenanceId === currentUser.userId) {
                    const assignedRequests = w.maintenanceRequestsAssignedTo || [];
                    return {
                      ...w,
                      maintenanceRequestsAssignedTo: assignedRequests.map(r =>
                        r.id === maintenanceRequest.id
                          ? { ...r, status: "completed" as const }
                          : r
                      ),
                    };
                  }
                  return w;
                });
                await AsyncStorage.setItem(
                  "@maintenance_workers",
                  JSON.stringify(updatedWorkers)
                );
              }

              Alert.alert("Success", "Maintenance request marked as completed", [
                { text: "OK", onPress: () => router.back() },
              ]);
            } catch (error) {
              console.error("Error marking request as done:", error);
              Alert.alert("Error", "Failed to mark request as completed");
            } finally {
              setIsSaving(false);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "#f59e0b";
      case "in_progress":
        return "#3b82f6";
      case "completed":
        return "#10b981";
      case "cancelled":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "low":
        return "#10b981";
      case "medium":
        return "#f59e0b";
      case "high":
        return "#ef4444";
      case "urgent":
        return "#8b0000";
      default:
        return "#6b7280";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <PageHeader title="Details" showBackButton={true} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!maintenanceRequest) {
    return (
      <View style={styles.container}>
        <PageHeader title="Details" showBackButton={true} />
        <Text style={styles.errorText}>Maintenance request not found</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
            
        <PageHeader title="Details"/>

        <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: "#f1f2f4" }}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={150}
        enableOnAndroid={true}
        >

      <View style={styles.content}>
        {/* Title and Status */}
        <View style={styles.section}>
          <View style={styles.titleRow}>
            <View style={styles.titleColumn}>
              <Text style={styles.label}>Title</Text>
              <Text style={styles.requestTitle}>{maintenanceRequest.title}</Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(maintenanceRequest.status) },
              ]}
            >
              <Text style={styles.badgeText}>
                {maintenanceRequest.status.replace("_", " ")}
              </Text>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.label}>Description</Text>
          <Text style={styles.description}>{maintenanceRequest.description}</Text>
          {maintenanceRequest.imageUri ? (
            <View style={{ marginTop: 12 }}>
              <Text style={styles.label}>Photo</Text>
              <Image source={{ uri: maintenanceRequest.imageUri }} style={styles.photoImage} />
            </View>
          ) : null}
        </View>

        {/* Priority and Date */}
        <View style={styles.section}>
          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Priority</Text>
              <View
                style={[
                  styles.priorityBadge,
                  { backgroundColor: getPriorityColor(maintenanceRequest.priority) },
                ]}
              >
                <Text style={styles.badgeText}>
                  {maintenanceRequest.priority.charAt(0).toUpperCase() +
                    maintenanceRequest.priority.slice(1)}
                </Text>
              </View>
            </View>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Submitted</Text>
              <Text style={styles.detailText}>
                {formatDate(maintenanceRequest.createdAt)}
              </Text>
            </View>
          </View>
        </View>

        {/* Property and Tenant Info */}
        {property && tenant && (
          <View style={styles.section}>
            <Text style={styles.label}>Property & Tenant</Text>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Property:</Text>
              <Text style={styles.infoValue}>{property.name}</Text>
              <Text style={[styles.infoLabel, { marginTop: 8 }]}>
                Address:
              </Text>
              <Text style={styles.infoValue}>{property.address}</Text>
              <Text style={[styles.infoLabel, { marginTop: 8 }]}>
                Tenant:
              </Text>
              <Text style={styles.infoValue}>{tenant.name}</Text>
              <Text style={[styles.infoLabel, { marginTop: 8 }]}>
                Contact:
              </Text>
              <Text style={styles.infoValue}>{tenant.email}</Text>
              <Text style={styles.infoValue}>{tenant.number}</Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={[
              styles.button,
              maintenanceRequest.status === "completed" && styles.buttonDisabled,
            ]}
            onPress={handleMarkAsDone}
            disabled={isSaving || maintenanceRequest.status === "completed"}
          >
            <Text
              style={[
                styles.buttonText,
                maintenanceRequest.status === "completed" && styles.buttonTextDisabled,
              ]}
            >
              {isSaving ? "Saving..." : "Mark as Completed"}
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
    color: "#111827",
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
  },
  errorText: {
    fontSize: 16,
    color: "#ef4444",
    textAlign: "center",
    marginTop: 40,
  },
  section: {
    backgroundColor: "#fff",
    borderRadius: 5,
    padding: 16,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleColumn: {
    flex: 1,
    marginRight: 8,
  },
  requestTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  statusBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  description: {
    fontSize: 16,
    color: "#374151",
    lineHeight: 24,
  },
  row: {
    flexDirection: "row",
    gap: 16,
  },
  rowItem: {
    flex: 1,
  },
  priorityBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  detailText: {
    fontSize: 14,
    color: "#374151",
  },
  infoBox: {
    backgroundColor: "#f9fafb",
    borderLeftWidth: 4,
    borderLeftColor: "#007AFF",
    padding: 12,
    borderRadius: 4,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6b7280",
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 14,
    color: "#111827",
    marginBottom: 2,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 20,
  },
  button: {
    backgroundColor: "#10b981",
    paddingVertical: 14,
    borderRadius: 5,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#d1d5db",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  buttonTextDisabled: {
    color: "#9ca3af",
  },
  photoImage: {
    width: "100%",
    height: 220,
    borderRadius: 5,
    resizeMode: "cover",
    marginTop: 8,
  },
});
