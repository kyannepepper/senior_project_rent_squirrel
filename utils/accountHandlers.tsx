import { router } from "expo-router";
import { Alert } from "react-native";
import { User } from "../types/models";
import {
  createLandlordAccount,
  createMaintenanceAccount,
  createTenantAccount,
} from "./accountUtils";

export const handleLandlordSubmit = async (
  name: string,
  number: string,
  email: string,
  password: string,
  setIsSubmitting: (submitting: boolean) => void,
  onLoginSuccess?: (user: User) => Promise<void>
) => {
  // Validation
  if (!name.trim() || !number.trim() || !email.trim() || !password.trim()) {
    Alert.alert("Error", "Please fill in all fields");
    return;
  }

  setIsSubmitting(true);

  try {
    const newUser = await createLandlordAccount(name, number, email, password);

    Alert.alert(
      "Success",
      "Landlord account created successfully!",
      [
        {
          text: "OK",
          onPress: async () => {
            // Log the user in if callback provided
            if (onLoginSuccess) {
              await onLoginSuccess(newUser);
            }
            router.replace("/landlord_pages");
          },
        },
      ]
    );
  } catch (error) {
    console.error("Error creating account:", error);
    Alert.alert("Error", "Failed to create account. Please try again.");
  } finally {
    setIsSubmitting(false);
  }
};

export const handleTenantSubmit = async (
  name: string,
  number: string,
  email: string,
  password: string,
  tenantId: string,
  setIsSubmitting: (submitting: boolean) => void,
  onLoginSuccess?: (user: User) => Promise<void>
) => {
  // Validation - name, number, email are pre-filled, only password needed
  if (!password.trim()) {
    Alert.alert("Error", "Please enter a password");
    return;
  }

  if (!tenantId) {
    Alert.alert("Error", "Tenant ID is missing");
    return;
  }

  setIsSubmitting(true);

  try {
    const newUser = await createTenantAccount(name, number, email, password, tenantId);

    Alert.alert(
      "Success",
      "Tenant account created successfully! Now let's sign your lease.",
      [
        {
          text: "OK",
          onPress: async () => {
            // Log the user in if callback provided
            if (onLoginSuccess) {
              await onLoginSuccess(newUser);
            }
            // Navigate to tenant pages
            router.replace("/tenant_pages");
          },
        },
      ]
    );
  } catch (error) {
    console.error("Error creating account:", error);
    Alert.alert("Error", "Failed to create account. Please try again.");
  } finally {
    setIsSubmitting(false);
  }
};

export const handleMaintenanceSubmit = async (
  name: string,
  number: string,
  email: string,
  password: string,
  landlordId: string,
  setIsSubmitting: (submitting: boolean) => void,
  onLoginSuccess?: (user: User) => Promise<void>
) => {
  // Validation
  if (!name.trim() || !number.trim() || !email.trim() || !password.trim()) {
    Alert.alert("Error", "Please fill in all fields");
    return;
  }

  if (!landlordId) {
    Alert.alert("Error", "Landlord ID is missing");
    return;
  }

  setIsSubmitting(true);

  try {
    const newUser = await createMaintenanceAccount(name, number, email, password, landlordId);

    Alert.alert(
      "Success",
      "Maintenance account created successfully!",
      [
        {
          text: "OK",
          onPress: async () => {
            // Log the user in if callback provided
            if (onLoginSuccess) {
              await onLoginSuccess(newUser);
            }
            router.replace("/maintenance_pages");
          },
        },
      ]
    );
  } catch (error) {
    console.error("Error creating account:", error);
    Alert.alert("Error", "Failed to create account. Please try again.");
  } finally {
    setIsSubmitting(false);
  }
};
