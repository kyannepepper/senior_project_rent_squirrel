import PageHeader from "@/components/PageHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useAuth } from "../../context/AuthContext";
import {
  MaintenanceRequest,
  MaintenanceWorker,
  Property,
  Tenant,
} from "../../types/models";
import {
  assignWorkerToMaintenance,
  deleteMaintenanceRequest,
  markMaintenanceAsDone,
  unassignWorkerFromMaintenance,
} from "../../utils/maintenanceHandlers";

export default function LandlordMaintenanceDetailsScreen() {
  const { currentUser } = useAuth();
  const { requestId } = useLocalSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [maintenanceRequest, setMaintenanceRequest] =
    useState<MaintenanceRequest | null>(null);
  const [property, setProperty] = useState<Property | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [maintenanceWorkers, setMaintenanceWorkers] = useState<MaintenanceWorker[]>([]);
  const [showWorkerModal, setShowWorkerModal] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState<MaintenanceWorker | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);

      // Load maintenance request
      const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
      if (requestsRaw) {
        const requests: MaintenanceRequest[] = JSON.parse(requestsRaw);
        const request = requests.find(r => r.id === requestId);
        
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

          // Load maintenance workers for this landlord
          const workersRaw = await AsyncStorage.getItem("@maintenance_workers");
          if (workersRaw) {
            const allWorkers: MaintenanceWorker[] = JSON.parse(workersRaw);
            // Filter workers assigned to this landlord
            const landlordWorkers = allWorkers.filter(w => {
              const landlordsRaw = AsyncStorage.getItem("@landlords");
              return landlordsRaw;
            });
            setMaintenanceWorkers(allWorkers); // For now, show all workers

            // Check if request is already assigned
            if (request.assignedTo) {
              const assignedWorker = allWorkers.find(w => w.maintenanceId === request.assignedTo);
              setSelectedWorker(assignedWorker || null);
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
    await markMaintenanceAsDone(maintenanceRequest, setIsSaving);
  };

  const handleAssignWorker = async (worker: MaintenanceWorker) => {
    await assignWorkerToMaintenance(
      maintenanceRequest,
      worker,
      setSelectedWorker,
      setShowWorkerModal,
      setIsSaving
    );
  };

  const handleUnassignWorker = async () => {
    await unassignWorkerFromMaintenance(
      maintenanceRequest,
      selectedWorker,
      setSelectedWorker,
      setIsSaving
    );
  };

  const handleDeleteRequest = async () => {
    await deleteMaintenanceRequest(maintenanceRequest, setIsSaving);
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
        <PageHeader title="Details"/>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!maintenanceRequest) {
    return (
      <View style={styles.container}>
        <PageHeader title="Details"/>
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

        {/* Assign to Maintenance Worker */}
        {maintenanceRequest.status !== "completed" && (
          <View style={styles.section}>
            <Text style={styles.label}>Assign to Maintenance Worker</Text>
            {selectedWorker ? (
              <View style={styles.assignedWorkerBox}>
                <View>
                  <Text style={styles.assignedWorkerName}>{selectedWorker.name}</Text>
                  <Text style={styles.assignedWorkerEmail}>{selectedWorker.email}</Text>
                  <Text style={styles.assignedWorkerPhone}>{selectedWorker.number}</Text>
                </View>
                <Pressable
                  style={styles.removeButton}
                  onPress={handleUnassignWorker}
                  disabled={isSaving}
                >
                  <Text style={styles.removeButtonText}>Remove</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                style={styles.assignButton}
                onPress={() => setShowWorkerModal(true)}
                disabled={isSaving}
              >
                <Text style={styles.assignButtonText}>+ Assign Worker</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          {maintenanceRequest.status === "completed" ? (
            <Pressable
              style={[styles.button, styles.deleteButton]}
              onPress={handleDeleteRequest}
              disabled={isSaving}
            >
              <Text style={styles.buttonText}>
                {isSaving ? "Deleting..." : "Delete Request"}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              style={styles.button}
              onPress={handleMarkAsDone}
              disabled={isSaving}
            >
              <Text style={styles.buttonText}>
                {isSaving ? "Saving..." : "Mark as Completed"}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Worker Selection Modal */}
      {showWorkerModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select a Maintenance Worker</Text>
              <Pressable
                onPress={() => setShowWorkerModal(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </Pressable>
            </View>

            <ScrollView style={styles.workersList}>
              {maintenanceWorkers.length === 0 ? (
                <Text style={styles.noWorkersText}>
                  No maintenance workers available
                </Text>
              ) : (
                maintenanceWorkers.map((worker) => (
                  <Pressable
                    key={worker.maintenanceId}
                    style={styles.workerItem}
                    onPress={() => handleAssignWorker(worker)}
                  >
                    <View style={styles.workerInfo}>
                      <Text style={styles.workerName}>{worker.name}</Text>
                      <Text style={styles.workerEmail}>{worker.email}</Text>
                    </View>
                    <Text style={styles.workerArrow}>›</Text>
                  </Pressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      )}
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
  assignButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 5,
    alignItems: "center",
  },
  assignButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  assignedWorkerBox: {
    backgroundColor: "#ecfdf5",
    borderWidth: 1,
    borderColor: "#10b981",
    borderRadius: 5,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  assignedWorkerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  assignedWorkerEmail: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  assignedWorkerPhone: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  removeButton: {
    backgroundColor: "#ef4444",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  removeButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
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
  deleteButton: {
    backgroundColor: "#ef4444",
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
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 40,
    maxHeight: "80%",
    minHeight: 300,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 24,
    color: "#6b7280",
  },
  workersList: {
    maxHeight: 400,
  },
  noWorkersText: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    marginVertical: 20,
  },
  workerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  workerInfo: {
    flex: 1,
  },
  workerName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  workerEmail: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  workerArrow: {
    fontSize: 24,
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
