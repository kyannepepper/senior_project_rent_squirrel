// app/landlord_pages/landlord_settings.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";

const paymentTypes = ["venmo", "cash", "check"];

export default function LandlordSettingsPage() {
  const { currentUser, logout } = useAuth();
  const [landlordName, setLandlordName] = useState<string>("");
  const [landlordPhone, setLandlordPhone] = useState<string>("");
  const [landlordEmail, setLandlordEmail] = useState<string>("");
  const [landlordID, setLandlordID] = useState<string>("");
  const [paymentType, setPaymentType] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, [currentUser]);

  const loadSettings = async () => {
    if (!currentUser?.userId) return;
    const landlordsRaw = await AsyncStorage.getItem("@landlords");
    if (landlordsRaw) {
      const landlords = JSON.parse(landlordsRaw);
      const landlord = landlords.find((l: any) => l.landlordId === currentUser.userId);
      if (landlord) {
        setLandlordName(landlord.name || "");
        setLandlordPhone(landlord.number || "");
        setLandlordEmail(currentUser.email || "");
        setLandlordID(landlord.landlordId || "");
        setPaymentType(landlord.payment_type || "");
        setDescription(landlord.payment_description || "");
      }
    }
  };

  const saveSettings = async () => {
    if (!currentUser?.userId) return;
    if (!paymentType || !description) {
      Alert.alert("Error", "Please select a payment type and enter details.");
      return;
    }
    setIsSaving(true);
    try {
      const landlordsRaw = await AsyncStorage.getItem("@landlords");
      if (landlordsRaw) {
        const landlords = JSON.parse(landlordsRaw);
        const idx = landlords.findIndex((l: any) => l.landlordId === currentUser.userId);
        if (idx !== -1) {
          landlords[idx].name = landlordName;
          landlords[idx].number = landlordPhone;
          landlords[idx].payment_type = paymentType;
          landlords[idx].payment_description = description;
          await AsyncStorage.setItem("@landlords", JSON.stringify(landlords));
          Alert.alert("Saved", "Settings updated successfully.");
        }
      }
    } catch (error) {
      console.error("Error saving settings:", error);
      Alert.alert("Error", "Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/");
    } catch (error) {
      console.error("Error logging out:", error);
      Alert.alert("Error", "Failed to logout.");
    }
  };

  return (
   <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
                               
      <PageHeader title="Settings"/>

      <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: "#f1f2f4" }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      extraScrollHeight={150}
      enableOnAndroid={true}
      >
      <View style={styles.content}>
        {/* Profile Section */}
        <Text style={styles.sectionTitle}>Profile Information</Text>
        <Text style={styles.label}>Full Name</Text>
        <TextInput
          style={styles.input}
          value={landlordName}
          onChangeText={setLandlordName}
          placeholder="Enter your full name"
        />
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={styles.input}
          value={landlordPhone}
          onChangeText={setLandlordPhone}
          placeholder="Enter your phone number"
          keyboardType="phone-pad"
        />
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={landlordEmail}
          editable={true}
          placeholder="Your email"
        />

        <Text style={styles.label}>Landlord ID: {landlordID}</Text>
        <Text>Share this ID only with your maintenance workers so they can create an account connected to your properties</Text>
        
        {/* Payment Settings Section */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Payment Settings</Text>
        <View style={styles.paymentTypeRow}>
          {paymentTypes.map(type => (
            <Pressable
              key={type}
              style={[styles.paymentTypeButton, paymentType === type && styles.selectedPaymentType]}
              onPress={() => setPaymentType(type)}
            >
              <Text style={[styles.paymentTypeText, paymentType === type && styles.selectedPaymentTypeText]}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Payment Details</Text>
        <TextInput
          style={styles.input}
          value={description}
          onChangeText={setDescription}
          placeholder={
            paymentType === "venmo"
              ? "Enter your Venmo username or link"
              : paymentType === "cash"
              ? "Enter instructions for paying cash"
              : paymentType === "check"
              ? "Enter instructions for paying by check"
              : "Enter payment details"
          }
          multiline
        />
        <Pressable style={styles.saveButton} onPress={saveSettings} disabled={isSaving}>
          <Text style={styles.saveButtonText}>{isSaving ? "Saving..." : "Save Settings"}</Text>
        </Pressable>

        {/* Logout Button */}
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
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
  title: {
    fontSize: 20,
    fontWeight: "700",
    flex: 1,
    marginLeft: 12,
  },
  content: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#111827",
  },
  paymentTypeRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  paymentTypeButton: {
    backgroundColor: "#e5e7eb",
    borderRadius: 5,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  selectedPaymentType: {
    backgroundColor: "#25979dff",
  },
  paymentTypeText: {
    fontSize: 15,
    color: "#374151",
    fontWeight: "500",
  },
  selectedPaymentTypeText: {
    color: "#fff",
    fontWeight: "700",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 5,
    padding: 16,
    fontSize: 16,
    minHeight: 60,
    marginBottom: 24,
  },
  saveButton: {
    backgroundColor: "#25979dff",
    padding: 16,
    borderRadius: 5,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
    color: "#111827",
    marginTop: 20,
  },
  logoutButton: {
    backgroundColor: "#ef4444",
    padding: 16,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 24,
    marginBottom: 40,
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
