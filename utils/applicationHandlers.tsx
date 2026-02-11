import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { Alert } from "react-native";
import { Application, Landlord, Property, Tenant } from "../types/models";

const generateTenantCode = (): string => {
  return Math.floor(10000 + Math.random() * 90000).toString();
};

export const acceptApplication = async (
  application: Application | null,
  property: Property | null,
  currentUserId: string | undefined,
  setIsProcessing: (processing: boolean) => void
) => {
  if (!application || !property) return;

  Alert.alert(
    "Accept Application",
    `Accept ${application.name}'s application for ${property.name}?`,
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Accept",
        onPress: async () => {
          setIsProcessing(true);
          try {
            // Generate unique tenant code
            const tenantId = generateTenantCode();

            // Create new tenant
            const newTenant: Tenant = {
              tenantId: tenantId,
              name: application.name,
              number: application.number,
              email: application.email,
              propertyId: property.propertyId,
            };

            // Save tenant to @tenants
            const tenantsRaw = await AsyncStorage.getItem("@tenants");
            const tenants: Tenant[] = tenantsRaw ? JSON.parse(tenantsRaw) : [];
            tenants.push(newTenant);
            await AsyncStorage.setItem("@tenants", JSON.stringify(tenants));

            // Update property with tenant
            const propertiesRaw = await AsyncStorage.getItem("@properties");
            if (propertiesRaw) {
              const properties: Property[] = JSON.parse(propertiesRaw);
              const updatedProperties = properties.map(p =>
                p.propertyId === property.propertyId
                  ? { ...p, tenantId: tenantId }
                  : p
              );
              await AsyncStorage.setItem("@properties", JSON.stringify(updatedProperties));
            }

            // Add tenant to landlord's tenants list
            const landlordsRaw = await AsyncStorage.getItem("@landlords");
            if (landlordsRaw) {
              const landlords: Landlord[] = JSON.parse(landlordsRaw);
              const updatedLandlords = landlords.map(l => {
                if (l.landlordId === currentUserId) {
                  return {
                    ...l,
                    tenants: [...(l.tenants || []), newTenant],
                    properties: l.properties?.map(p =>
                      p.propertyId === property.propertyId
                        ? { ...p, tenantId: tenantId }
                        : p
                    ) || []
                  };
                }
                return l;
              });
              await AsyncStorage.setItem("@landlords", JSON.stringify(updatedLandlords));
            }

            // Delete all applications for this property (accepted and rejected)
            const applicationsRaw = await AsyncStorage.getItem("@applications");
            if (applicationsRaw) {
              const applications: Application[] = JSON.parse(applicationsRaw);
              // Remove all applications for this property
              const updatedApplications = applications.filter(
                a => a.propertyId !== property.propertyId
              );
              await AsyncStorage.setItem("@applications", JSON.stringify(updatedApplications));
            }

            Alert.alert(
              "Application Accepted!",
              `Tenant Code: ${tenantId}\n\nShare this code with ${application.name} so they can create their account and sign the lease.`,
              [{ text: "OK", onPress: () => router.push('/landlord_pages') }]
            );
          } catch (error) {
            console.error("Error accepting application:", error);
            Alert.alert("Error", "Failed to accept application. Please try again.");
          } finally {
            setIsProcessing(false);
          }
        }
      }
    ]
  );
};

export const rejectApplication = async (
  application: Application | null,
  applicationId: string | string[] | undefined,
  setIsProcessing: (processing: boolean) => void
) => {
  if (!application) return;

  Alert.alert(
    "Reject Application",
    `Are you sure you want to reject ${application.name}'s application?`,
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reject",
        style: "destructive",
        onPress: async () => {
          setIsProcessing(true);
          try {
            // Delete the application
            const applicationsRaw = await AsyncStorage.getItem("@applications");
            if (applicationsRaw) {
              const applications: Application[] = JSON.parse(applicationsRaw);
              const updatedApplications = applications.filter(a => a.id !== applicationId);
              await AsyncStorage.setItem("@applications", JSON.stringify(updatedApplications));
            }

            Alert.alert("Application Rejected", "The application has been deleted.", [
              { text: "OK", onPress: () => router.push('../landlord_pages/index') }
            ]);
          } catch (error) {
            console.error("Error rejecting application:", error);
            Alert.alert("Error", "Failed to reject application. Please try again.");
          } finally {
            setIsProcessing(false);
          }
        }
      }
    ]
  );
};
