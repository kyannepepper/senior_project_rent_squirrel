// tenant_pages/application_page.tsx
import PageHeader from "@/components/PageHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import uuid from "react-native-uuid";
import { Application, Property } from "../../types/models";

export default function ApplicationPage() {
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [selectedPropertyId, setSelectedPropertyId] = useState("");
  const [moveInDate, setMoveInDate] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    const loadProperties = async () => {
      try {
        const raw = await AsyncStorage.getItem("@properties");
        if (raw) {
          const propertyList: Property[] = JSON.parse(raw);
          setProperties(propertyList);
        }
      } catch (error) {
        console.error("Error loading properties:", error);
      }
    };

    loadProperties();
  }, []);

  const handleSubmit = async () => {
    // Validation
    if (!name.trim() || !number.trim() || !email.trim() || !selectedPropertyId || !moveInDate.trim()) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);

    try {
      const newApplication: Application = {
        id: String(uuid.v4()),
        name: name.trim(),
        number: number.trim(),
        email: email.trim(),
        propertyId: selectedPropertyId,
        moveInDate: moveInDate.trim(),
        status: "pending",
        notes: notes.trim(),
      };

      // Get existing applications
      const existing = await AsyncStorage.getItem("@applications");
      const applications: Application[] = existing ? JSON.parse(existing) : [];
      
      // Add new application
      applications.push(newApplication);
      
      // Save back to storage
      await AsyncStorage.setItem("@applications", JSON.stringify(applications));

      Alert.alert(
        "Success",
        "Your application has been submitted!",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error("Error submitting application:", error);
      Alert.alert("Error", "Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
   <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>

      <PageHeader title="Application"/>
  
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: "#f1f2f4" }}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={150}
        enableOnAndroid={true}
      >

      <View style={styles.form}>
        <View style={styles.field}>
          <Text style={styles.label}>Name *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Number *</Text>
          <TextInput
            style={styles.input}
            value={number}
            onChangeText={setNumber}
            placeholder="Enter your number number"
            keyboardType="number-pad"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Email *</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Select Property *</Text>
          {properties.length === 0 ? (
            <Text style={styles.emptyText}>No properties available</Text>
          ) : (
            <View style={styles.propertyList}>
              {properties.map((property) => (
                <Pressable
                  key={property.propertyId}
                  style={[
                    styles.propertyCard,
                    selectedPropertyId === property.propertyId && styles.propertyCardSelected,
                  ]}
                  onPress={() => setSelectedPropertyId(property.propertyId)}
                >
                  <View style={styles.propertyInfo}>
                    {property.imageUri && (
                      <Image 
                        source={{ uri: property.imageUri }} 
                        style={styles.propertyImage}
                        resizeMode="cover"
                      />
                    )}
                    <View style={styles.propertyInfoText}>
                      <Text style={styles.propertyName}>{property.name}</Text>
                      <Text style={styles.propertyAddress}>{property.address}</Text>
                      <Text style={styles.propertyRent}>${property.rent}/month</Text>
                    </View>
                  </View>
                  {selectedPropertyId === property.propertyId && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Move-In Date *</Text>
          <TextInput
            style={styles.input}
            value={moveInDate}
            onChangeText={setMoveInDate}
            placeholder="MM/DD/YYYY"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={notes}
            onChangeText={setNotes}
            placeholder="Any additional information"
            multiline
            numberOfLines={4}
          />
        </View>

        <Pressable
          style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting ? "Submitting..." : "Submit Application"}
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
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  submitButton: {
    backgroundColor: '#25979dff',
    padding: 16,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 20,
  },
  submitButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  propertyList: {
    gap: 12,
  },
  propertyCard: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#d1d5db",
    borderRadius: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  propertyCardSelected: {
    borderColor: '#25979dff',
    backgroundColor: "#f0fdf4",
  },
  propertyInfo: {
    flex: 1,
    flexDirection: 'row',
  },
  propertyImage: {
    height: 100,
    width: 100,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  propertyInfoText: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: 15,
  },
  propertyName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 4,
  },
  propertyAddress: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 4,
  },
  propertyRent: {
    fontSize: 14,
    fontWeight: "600",
    color: '#25979dff',
  },
  checkmark: {
    fontSize: 24,
    color: '#25979dff',
    fontWeight: "700",
    marginRight: 20,
  },
  emptyText: {
    fontSize: 14,
    color: "#6b7280",
    fontStyle: "italic",
  },
});