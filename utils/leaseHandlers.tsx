import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { Alert } from "react-native";
import uuid from "react-native-uuid";
import { Lease, Property, Tenant } from "../types/models";

export const saveLease = async (
  leaseText: string,
  tenantId: string | string[] | undefined,
  tenant: Tenant | null,
  setIsSaving: (saving: boolean) => void
) => {
  if (!leaseText.trim()) {
    Alert.alert("Error", "Please enter lease terms");
    return;
  }

  if (!tenant || !tenantId) {
    Alert.alert("Error", "Tenant information is missing");
    return;
  }

  setIsSaving(true);

  try {
    const newLease: Lease = {
      id: String(uuid.v4()),
      text: leaseText.trim(),
      tenantId: tenantId as string,
      signed: false,
    };

    // Save lease
    const leasesRaw = await AsyncStorage.getItem("@leases");
    const leases: Lease[] = leasesRaw ? JSON.parse(leasesRaw) : [];
    leases.push(newLease);
    await AsyncStorage.setItem("@leases", JSON.stringify(leases));

    Alert.alert(
      "Lease Created!",
      `The lease for ${tenant.name} has been created. They can now sign it when they create their account.`,
      [{ text: "OK", onPress: () => router.back() }]
    );
  } catch (error) {
    console.error("Error saving lease:", error);
    Alert.alert("Error", "Failed to save lease. Please try again.");
  } finally {
    setIsSaving(false);
  }
};

export const getDefaultLeaseTemplate = (
  tenant: Tenant | null,
  property: Property | null
): string => {
  return `RESIDENTIAL LEASE AGREEMENT

This Lease Agreement is entered into on ${new Date().toLocaleDateString()}.

PARTIES:
Landlord: [Landlord Name]
Tenant: ${tenant?.name || "[Tenant Name]"}

PROPERTY:
Address: ${property?.address || "[Property Address]"}

TERM:
This lease shall commence on the move-in date and continue on a month-to-month basis.

RENT:
Monthly Rent: $${property?.rent || "[Rent Amount]"}
Due Date: 1st day of each month

SECURITY DEPOSIT:
Amount: $${property ? property.rent * 1.5 : "[Deposit Amount]"}

UTILITIES:
Tenant shall be responsible for all utilities including but not limited to electricity, gas, water, internet, and trash collection.

MAINTENANCE:
Tenant agrees to maintain the property in good condition and report any necessary repairs promptly.

TERMINATION:
Either party may terminate this lease with 30 days written notice.

RULES AND REGULATIONS:
1. No smoking inside the property
2. No pets without written permission
3. Quiet hours between 10 PM and 8 AM
4. Property must be kept clean and in good condition

By checking the box, both parties agree to all terms and conditions stated in this lease agreement.

Date: ${new Date().toLocaleDateString()}`;
};
