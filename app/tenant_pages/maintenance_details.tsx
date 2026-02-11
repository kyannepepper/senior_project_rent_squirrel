import PageHeader from "@/components/PageHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useAuth } from "../../context/AuthContext";
import {
  Landlord,
  MaintenanceRequest,
  Property,
  Tenant,
} from "../../types/models";


export default function TenantMaintenanceDetailsScreen() {
  const { currentUser } = useAuth();
  const { requestId, tenantId } = useLocalSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [existingRequest, setExistingRequest] =
    useState<MaintenanceRequest | null>(null);
  const [currentTenantId, setCurrentTenantId] = useState<string>("");
  const [propertyId, setPropertyId] = useState<string>("");
  const [landlordId, setLandlordId] = useState<string>("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">(
    "medium"
  );
  const [imageUri, setImageUri] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      // Get tenant info
      const tenantsRaw = await AsyncStorage.getItem("@tenants");
      if (tenantsRaw && currentUser?.userId) {
        const tenants: Tenant[] = JSON.parse(tenantsRaw);
        const currentTenant = tenants.find(t => t.email === currentUser.email);

        if (currentTenant) {
          setCurrentTenantId(currentTenant.tenantId);
          setPropertyId(currentTenant.propertyId);

          // Get landlord info from property
          const propertiesRaw = await AsyncStorage.getItem("@properties");
          if (propertiesRaw) {
            const properties: Property[] = JSON.parse(propertiesRaw);
            const property = properties.find(
              p => p.propertyId === currentTenant.propertyId
            );
            if (property) {
              setLandlordId(property.landlordId);
            }
          }

          // If editing, load existing request
          if (requestId) {
            const requestsRaw = await AsyncStorage.getItem(
              "@maintenanceRequests"
            );
            if (requestsRaw) {
              const requests: MaintenanceRequest[] = JSON.parse(requestsRaw);
              const request = requests.find(r => r.id === requestId);
              if (request) {
                setExistingRequest(request);
                setTitle(request.title);
                setDescription(request.description);
                setPriority(request.priority);
                setImageUri(request.imageUri || null);
              }
            }
          }
        }
      }
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert("Error", "Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const generateId = (): string => {
    return Math.random().toString(36).substr(2, 9);
  };

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert(
          "Permission required",
          "Permission to access the photo library is required to attach an image."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });

      // Handle both new (assets) and legacy (uri) shapes
      const uri = (result as any)?.assets?.[0]?.uri ?? (result as any)?.uri;
      if (uri) {
        setImageUri(uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const removeImage = () => {
    setImageUri(null);
  };

  const handleSave = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Validation", "Please fill in all fields");
      return;
    }

    setIsSaving(true);
    try {
      if (existingRequest) {
        // Update existing request
        const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
        if (requestsRaw) {
          const requests: MaintenanceRequest[] = JSON.parse(requestsRaw);
          const updatedRequests = requests.map(r =>
            r.id === existingRequest.id
              ? {
                  ...r,
                  title,
                  description,
                  priority,
                  updatedAt: new Date().toISOString(),
                  imageUri: imageUri || null,
                }
              : r
          );
          await AsyncStorage.setItem(
            "@maintenanceRequests",
            JSON.stringify(updatedRequests)
          );
        }

        Alert.alert("Success", "Maintenance request updated successfully", [
          { text: "OK", onPress: () => router.back() },
        ]);
      } else {
        // Create new request
        const newRequest: MaintenanceRequest = {
          id: generateId(),
          title,
          description,
          priority,
          status: "pending",
          tenantId: currentTenantId,
          propertyId,
          createdAt: new Date().toISOString(),
          imageUri: imageUri || null,
          assignedTo: null,
        };

        // Save to maintenance requests
        const requestsRaw = await AsyncStorage.getItem("@maintenanceRequests");
        const requests: MaintenanceRequest[] = requestsRaw
          ? JSON.parse(requestsRaw)
          : [];
        requests.push(newRequest);
        await AsyncStorage.setItem("@maintenanceRequests", JSON.stringify(requests));

        // Add to landlord's maintenance requests list
        const landlordsRaw = await AsyncStorage.getItem("@landlords");
        if (landlordsRaw) {
          const landlords: Landlord[] = JSON.parse(landlordsRaw);
          const updatedLandlords = landlords.map(l => {
            if (l.landlordId === landlordId) {
              // Create maintenance request in landlord's context
              // This could be stored in a separate array if needed
              return l;
            }
            return l;
          });
          await AsyncStorage.setItem(
            "@landlords",
            JSON.stringify(updatedLandlords)
          );
        }

        Alert.alert(
          "Success",
          "Maintenance request created successfully",
          [{ text: "OK", onPress: () => router.back() }]
        );
      }
    } catch (error) {
      console.error("Error saving maintenance request:", error);
      Alert.alert("Error", "Failed to save maintenance request");
    } finally {
      setIsSaving(false);
    }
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
        <PageHeader title="Details"/>
    
        <KeyboardAwareScrollView
          style={{ flex: 1, backgroundColor: "#f1f2f4" }}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          extraScrollHeight={150}
          enableOnAndroid={true}
        >
      <View style={styles.content}>
        <View style={styles.formGroup}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Leaky faucet, Broken window"
            value={title}
            onChangeText={setTitle}
            editable={!isSaving}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Describe the maintenance issue in detail..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            editable={!isSaving}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Priority</Text>
          <View style={styles.priorityContainer}>
            {(
              ["low", "medium", "high", "urgent"] as const
            ).map((p) => (
              <Pressable
                key={p}
                style={[
                  styles.priorityButton,
                  priority === p && styles.priorityButtonActive,
                  {
                    backgroundColor:
                      priority === p ? getPriorityColor(p) : "#e5e7eb",
                  },
                ]}
                onPress={() => setPriority(p)}
                disabled={isSaving}
              >
                <Text
                  style={[
                    styles.priorityButtonText,
                    priority === p && { color: "#fff" },
                  ]}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Photo (optional)</Text>
          <View style={styles.imagePreview}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.imagePreviewImage} />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={{ color: "#9ca3af" }}>No photo attached</Text>
              </View>
            )}
          </View>

          <View style={styles.imageButtonContainer}>
            <Pressable
              style={[styles.imageButton, { backgroundColor: '#25979dff'}]}
              onPress={pickImage}
              disabled={isSaving}
            >
              <Text style={{ color: "#fff", fontWeight: "600" }}>
                {imageUri ? "Change Photo" : "Choose Photo"}
              </Text>
            </Pressable>

            {imageUri ? (
              <Pressable
                style={[styles.imageButton, { backgroundColor: "#ef4444" }]}
                onPress={removeImage}
                disabled={isSaving}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>Remove</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Pressable
            style={[styles.button, styles.cancelButton]}
            onPress={() => router.back()}
            disabled={isSaving}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.submitButton]}
            onPress={handleSave}
            disabled={isSaving}
          >
            <Text style={styles.submitButtonText}>
              {isSaving
                ? "Saving..."
                : existingRequest
                ? "Update Request"
                : "Submit Request"}
            </Text>
          </Pressable>
        </View>
      </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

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
    color: '#25979dff',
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
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 5,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: "#111827",
  },
  textArea: {
    height: 120,
    paddingTop: 12,
  },
  priorityContainer: {
    flexDirection: "row",
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#d1d5db",
    alignItems: "center",
  },
  priorityButtonActive: {
    borderColor: "transparent",
  },
  priorityButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6b7280",
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 32,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 5,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#e5e7eb",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6b7280",
  },
  submitButton: {
    backgroundColor: '#25979dff',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  imagePreview: {
    height: 160,
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  imagePreviewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  imagePlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  imageButtonContainer: {
    flexDirection: "row",
    gap: 12,
  },
  imageButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: "center",
  },
});
