// app/landlord_pages/property_details.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { Landlord, Property } from "../../types/models";


export default function PropertyDetailsPage() {
  const { currentUser } = useAuth();
  const { propertyId } = useLocalSearchParams();
  const isEditMode = !!propertyId;

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [rent, setRent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [imageUri, setImageUri] = useState<string | null>(null);

  useEffect(() => {
    if (isEditMode) {
      loadProperty();
    } else {
      setIsLoading(false);
    }
  }, [propertyId]);

  const loadProperty = async () => {
    try {
      const propertiesRaw = await AsyncStorage.getItem("@properties");
      if (propertiesRaw) {
        const properties: Property[] = JSON.parse(propertiesRaw);
        const property = properties.find(p => p.propertyId === propertyId);
        
        if (property) {
          setName(property.name);
          setAddress(property.address);
          setRent(property.rent.toString());
          setImageUri(property.imageUri || null);
        }
      }
    } catch (error) {
      console.error("Error loading property:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const generatePropertyCode = (): string => {
    return Math.floor(10000 + Math.random() * 90000).toString();
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (permissionResult.status !== "granted") {
        Alert.alert("Permission required", "Permission to access the photo library is required.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.cancelled) {
        // support both old and new result shapes
        // @ts-ignore
        const uri = result.assets?.[0]?.uri ?? result.uri;
        setImageUri(uri ?? null);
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
    if (!name.trim() || !address.trim() || !rent.trim()) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    const rentAmount = parseFloat(rent);
    if (isNaN(rentAmount) || rentAmount <= 0) {
      Alert.alert("Error", "Please enter a valid rent amount");
      return;
    }

    setIsSaving(true);

    try {
      if (isEditMode) {
        // Update existing property
        const propertiesRaw = await AsyncStorage.getItem("@properties");
        if (propertiesRaw) {
          const properties: Property[] = JSON.parse(propertiesRaw);
          const updatedProperties = properties.map(p =>
            p.propertyId === propertyId
              ? { ...p, name: name.trim(), address: address.trim(), rent: rentAmount, imageUri: imageUri || null }
              : p
          );
          await AsyncStorage.setItem("@properties", JSON.stringify(updatedProperties));

          // Update in landlord's properties array
          const landlordsRaw = await AsyncStorage.getItem("@landlords");
          if (landlordsRaw) {
            const landlords: Landlord[] = JSON.parse(landlordsRaw);
            const updatedLandlords = landlords.map(l => {
              if (l.landlordId === currentUser?.userId) {
                return {
                  ...l,
                  properties: l.properties?.map(p =>
                    p.propertyId === propertyId
                      ? { ...p, name: name.trim(), address: address.trim(), rent: rentAmount, imageUri: imageUri || null }
                      : p
                  ) || []
                };
              }
              return l;
            });
            await AsyncStorage.setItem("@landlords", JSON.stringify(updatedLandlords));
          }
        }

        Alert.alert("Success", "Property updated successfully!", [
          { text: "OK", onPress: () => router.back() }
        ]);
      } else {
        // Create new property
        const newPropertyId = generatePropertyCode();
        const newProperty: Property = {
          propertyId: newPropertyId,
          name: name.trim(),
          address: address.trim(),
          rent: rentAmount,
          tenantId: null,
          imageUri: imageUri || null,
          landlordId: currentUser?.userId || "",
        };

        // Add to properties list
        const propertiesRaw = await AsyncStorage.getItem("@properties");
        const properties: Property[] = propertiesRaw ? JSON.parse(propertiesRaw) : [];
        properties.push(newProperty);
        await AsyncStorage.setItem("@properties", JSON.stringify(properties));

        // Add to landlord's properties array
        const landlordsRaw = await AsyncStorage.getItem("@landlords");
        if (landlordsRaw) {
          const landlords: Landlord[] = JSON.parse(landlordsRaw);
          const updatedLandlords = landlords.map(l => {
            if (l.landlordId === currentUser?.userId) {
              return {
                ...l,
                properties: [...(l.properties || []), newProperty]
              };
            }
            return l;
          });
          await AsyncStorage.setItem("@landlords", JSON.stringify(updatedLandlords));
        }

        Alert.alert("Success", "Property created successfully!", [
          { text: "OK", onPress: () => router.back() }
        ]);
      }
    } catch (error) {
      console.error("Error saving property:", error);
      Alert.alert("Error", "Failed to save property. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    Alert.alert(
      "Delete Property",
      "Are you sure you want to delete this property? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              // Remove from properties list
              const propertiesRaw = await AsyncStorage.getItem("@properties");
              if (propertiesRaw) {
                const properties: Property[] = JSON.parse(propertiesRaw);
                const updatedProperties = properties.filter(p => p.propertyId !== propertyId);
                await AsyncStorage.setItem("@properties", JSON.stringify(updatedProperties));
              }

              // Remove from landlord's properties array
              const landlordsRaw = await AsyncStorage.getItem("@landlords");
              if (landlordsRaw) {
                const landlords: Landlord[] = JSON.parse(landlordsRaw);
                const updatedLandlords = landlords.map(l => {
                  if (l.landlordId === currentUser?.userId) {
                    return {
                      ...l,
                      properties: l.properties?.filter(p => p.propertyId !== propertyId) || []
                    };
                  }
                  return l;
                });
                await AsyncStorage.setItem("@landlords", JSON.stringify(updatedLandlords));
              }

              Alert.alert("Success", "Property deleted successfully!", [
                { text: "OK", onPress: () => router.back() }
              ]);
            } catch (error) {
              console.error("Error deleting property:", error);
              Alert.alert("Error", "Failed to delete property.");
            }
          }
        }
      ]
    );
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
      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Property Name *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g. Sunset Apartments"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Address *</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="e.g. 123 Main St, City, State 12345"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Monthly Rent *</Text>
          <TextInput
            style={styles.input}
            value={rent}
            onChangeText={setRent}
            placeholder="e.g. 1500"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Image</Text>
          {imageUri ? (
            <View style={styles.imageRow}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
              <View style={styles.imageButtons}>
                <Pressable style={styles.imageButton} onPress={pickImage}>
                  <Text style={styles.imageButtonText}>Change Image</Text>
                </Pressable>
                <Pressable style={[styles.imageButton, styles.removeImageButton]} onPress={removeImage}>
                  <Text style={[styles.imageButtonText, { color: "#fff" }]}>Remove</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable style={styles.chooseImageButton} onPress={pickImage}>
              <Text style={styles.chooseImageButtonText}>Choose Image</Text>
            </Pressable>
          )}
        </View>

        <Pressable
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? "Saving..." : isEditMode ? "Update Property" : "Create Property"}
          </Text>
        </Pressable>

        {isEditMode && (
          <Pressable
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Text style={styles.deleteButtonText}>Delete Property</Text>
          </Pressable>
        )}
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
  form: {
    padding: 20,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#111827",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 5,
    padding: 12,
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: '#25979dff',
    padding: 16,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 10,
  },
  saveButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#ef4444",
    padding: 16,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 12,
  },
  deleteButtonText: {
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
  imageRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  imagePreview: {
    width: 120,
    height: 80,
    borderRadius: 5,
    backgroundColor: "#f3f4f6",
  },
  imageButtons: {
    flex: 1,
    justifyContent: "space-between",
    height: 80,
  },
  imageButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    alignItems: "center",
  },
  removeImageButton: {
    backgroundColor: "#ef4444",
  },
  imageButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  chooseImageButton: {
    backgroundColor: "#f3f4f6",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 5,
    alignItems: "center",
  },
  chooseImageButtonText: {
    color: "#374151",
    fontSize: 14,
    fontWeight: "600",
  },
});