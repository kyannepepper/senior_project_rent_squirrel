import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { Alert } from "react-native";
import { MaintenanceRequest, MaintenanceWorker } from "../types/models";

export const markMaintenanceAsDone = async (
  maintenanceRequest: MaintenanceRequest | null,
  setIsSaving: (saving: boolean) => void
) => {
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
            const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
            if (requestsRaw) {
              const requests: MaintenanceRequest[] = JSON.parse(requestsRaw);
              const updatedRequests = requests.map((r: MaintenanceRequest) =>
                r.id === maintenanceRequest.id
                  ? { ...r, status: "completed" as const }
                  : r
              );
              await AsyncStorage.setItem(
                "@maintenanceRequests",
                JSON.stringify(updatedRequests)
              );

              Alert.alert("Success", "Maintenance request marked as completed", [
                { text: "OK", onPress: () => router.back() },
              ]);
            }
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

export const assignWorkerToMaintenance = async (
  maintenanceRequest: MaintenanceRequest | null,
  worker: MaintenanceWorker,
  setSelectedWorker: (worker: MaintenanceWorker) => void,
  setShowWorkerModal: (show: boolean) => void,
  setIsSaving: (saving: boolean) => void
) => {
  setIsSaving(true);
  try {
    if (!maintenanceRequest) return;

    // Update the maintenance request with assigned worker
    const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
    if (requestsRaw) {
      const requests: MaintenanceRequest[] = JSON.parse(requestsRaw);
      const updatedRequests = requests.map((r: MaintenanceRequest) =>
        r.id === maintenanceRequest.id
          ? { ...r, assignedTo: worker.maintenanceId }
          : r
      );
      await AsyncStorage.setItem(
        "@maintenanceRequests",
        JSON.stringify(updatedRequests)
      );
    }

    // Add the maintenance request to the worker's assigned list
    const workersRaw = await AsyncStorage.getItem("@maintenance_workers");
    if (workersRaw) {
      const workers: MaintenanceWorker[] = JSON.parse(workersRaw);
      const updatedWorkers = workers.map(w => {
        if (w.maintenanceId === worker.maintenanceId) {
          // Initialize the array if it doesn't exist
          const assignedRequests = w.maintenanceRequestsAssignedTo || [];
          
          // Check if request is already assigned to this worker
          const isAlreadyAssigned = assignedRequests.some(
            (r: MaintenanceRequest) => r.id === maintenanceRequest.id
          );

          if (!isAlreadyAssigned) {
            return {
              ...w,
              maintenanceRequestsAssignedTo: [
                ...assignedRequests,
                maintenanceRequest,
              ],
            };
          }
        }
        return w;
      });
      await AsyncStorage.setItem(
        "@maintenance_workers",
        JSON.stringify(updatedWorkers)
      );
    }

    setSelectedWorker(worker);
    setShowWorkerModal(false);

    Alert.alert(
      "Success",
      `Maintenance request assigned to ${worker.name}`
    );
  } catch (error) {
    console.error("Error assigning worker:", error);
    Alert.alert("Error", "Failed to assign worker");
  } finally {
    setIsSaving(false);
  }
};

export const unassignWorkerFromMaintenance = async (
  maintenanceRequest: MaintenanceRequest | null,
  selectedWorker: MaintenanceWorker | null,
  setSelectedWorker: (worker: MaintenanceWorker | null) => void,
  setIsSaving: (saving: boolean) => void
) => {
  if (!maintenanceRequest || !selectedWorker) return;

  Alert.alert(
    "Unassign Worker",
    `Remove assignment from ${selectedWorker.name}?`,
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Unassign",
        style: "destructive",
        onPress: async () => {
          setIsSaving(true);
          try {
            // Remove assignment from request
            const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
            if (requestsRaw) {
              const requests: MaintenanceRequest[] = JSON.parse(requestsRaw);
              const updatedRequests = requests.map((r: MaintenanceRequest) =>
                r.id === maintenanceRequest.id
                  ? { ...r, assignedTo: null }
                  : r
              );
              await AsyncStorage.setItem(
                "@maintenanceRequests",
                JSON.stringify(updatedRequests)
              );
            }

            // Remove request from worker's assigned list
            const workersRaw = await AsyncStorage.getItem("@maintenance_workers");
            if (workersRaw) {
              const workers: MaintenanceWorker[] = JSON.parse(workersRaw);
              const updatedWorkers = workers.map(w => {
                if (w.maintenanceId === selectedWorker.maintenanceId) {
                  const assignedRequests = w.maintenanceRequestsAssignedTo || [];
                  return {
                    ...w,
                    maintenanceRequestsAssignedTo: assignedRequests.filter(
                      (r: MaintenanceRequest) => r.id !== maintenanceRequest.id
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

            setSelectedWorker(null);
            Alert.alert("Success", "Worker assignment removed");
          } catch (error) {
            console.error("Error unassigning worker:", error);
            Alert.alert("Error", "Failed to unassign worker");
          } finally {
            setIsSaving(false);
          }
        },
      },
    ]
  );
};

export const deleteMaintenanceRequest = async (
  maintenanceRequest: MaintenanceRequest | null,
  setIsSaving: (saving: boolean) => void
) => {
  if (!maintenanceRequest) return;

  Alert.alert(
    "Delete Request",
    "Are you sure you want to delete this completed maintenance request? This action cannot be undone.",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsSaving(true);
          try {
            // Remove request from maintenanceRequests
            const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
            if (requestsRaw) {
              const requests: MaintenanceRequest[] = JSON.parse(requestsRaw);
              const updatedRequests = requests.filter(r => r.id !== maintenanceRequest.id);
              await AsyncStorage.setItem(
                "@maintenanceRequests",
                JSON.stringify(updatedRequests)
              );
            }

            // If request was assigned, remove from worker's list
            if (maintenanceRequest.assignedTo) {
              const workersRaw = await AsyncStorage.getItem("@maintenance_workers");
              if (workersRaw) {
                const workers: MaintenanceWorker[] = JSON.parse(workersRaw);
                const updatedWorkers = workers.map(w => {
                  if (w.maintenanceId === maintenanceRequest.assignedTo) {
                    const assignedRequests = w.maintenanceRequestsAssignedTo || [];
                    return {
                      ...w,
                      maintenanceRequestsAssignedTo: assignedRequests.filter(
                        r => r.id !== maintenanceRequest.id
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
            }

            Alert.alert("Success", "Maintenance request deleted");
            router.back();
          } catch (error) {
            console.error("Error deleting request:", error);
            Alert.alert("Error", "Failed to delete request");
          } finally {
            setIsSaving(false);
          }
        },
      },
    ]
  );
};
