// app/landlord_pages/properties.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { Application, Lease, Property } from "../../types/models";


export default function PropertiesPage() {
  const { currentUser } = useAuth();
  const [properties, setProperties] = useState<Property[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [leases, setLeases] = useState<Lease[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load properties
      const propertiesRaw = await AsyncStorage.getItem("@properties");
      if (propertiesRaw) {
        const allProperties: Property[] = JSON.parse(propertiesRaw);
        const landlordProperties = allProperties.filter(
          p => p.landlordId === currentUser?.userId
        );
        setProperties(landlordProperties);
      }

      // Load applications
      const applicationsRaw = await AsyncStorage.getItem("@applications");
      if (applicationsRaw) {
        const allApplications: Application[] = JSON.parse(applicationsRaw);
        setApplications(allApplications);
      }

      // Load leases
      const leasesRaw = await AsyncStorage.getItem("@leases");
      if (leasesRaw) {
        const allLeases: Lease[] = JSON.parse(leasesRaw);
        setLeases(allLeases);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getApplicationCount = (propertyId: string) => {
    return applications.filter(app => 
      app.propertyId === propertyId && app.status === "pending"
    ).length;
  };

  const needsLease = (property: Property) => {
    if (!property.tenantId) return false;
    // Check if there's a lease for this tenant
    console.log(leases.some(lease => lease.tenantId === property.tenantId))
    return !leases.some(lease => lease.tenantId === property.tenantId);
  };

  const handleApplicationClick = (propertyId: string) => {
    const propertyApplications = applications.filter(app => 
      app.propertyId === propertyId && app.status === "pending"
    );

    if (propertyApplications.length === 1) {
      // Go directly to application details
      router.push({
        pathname: "/landlord_pages/application_details",
        params: { applicationId: propertyApplications[0].id }
      });
    } else if (propertyApplications.length > 1) {
      // Go to applications list for this property
      router.push({
        pathname: "/landlord_pages/applications_list",
        params: { propertyId: propertyId }
      });
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
                    
          <PageHeader title="Properties"/>
    
          <KeyboardAwareScrollView
          style={{ flex: 1, backgroundColor: "#f1f2f4" }}
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          extraScrollHeight={150}
          enableOnAndroid={true}
          >

      <View style={styles.content}>
        <Pressable
          style={styles.addButton}
          onPress={() => router.push("/landlord_pages/property_details")}
        >
          <Text style={styles.addButtonText}>+ Add New Property</Text>
        </Pressable>

        {isLoading ? (
          <Text style={styles.loadingText}>Loading properties...</Text>
        ) : properties.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Image style={{height: 40, width: 40, marginBottom: 20}} source={require('../../assets/images/town.png')} />
            <Text style={styles.emptyTitle}>No Properties Yet</Text>
            <Text style={styles.emptyText}>
              Add your first property to get started
            </Text>
          </View>
        ) : (
          <View style={styles.propertiesList}>
            {properties.map((property) => {
              const appCount = getApplicationCount(property.propertyId);
              const requiresLease = needsLease(property);
              return (
                <View key={property.propertyId} style={styles.propertyWrapper}>
                  <Pressable
                    style={styles.propertyCard}
                    onPress={() => 
                      router.push({
                        pathname: "/landlord_pages/property_details",
                        params: { propertyId: property.propertyId }
                      })
                    }
                  >
                    <View style={styles.propertyInfo}>
                      <Text style={styles.propertyName}>{property.name}</Text>
                      <Text style={styles.propertyAddress}>{property.address}</Text>
                      <View style={styles.propertyFooter}>
                        <Text style={styles.propertyRent}>${property.rent}/month</Text>
                        <Text style={[
                          styles.propertyStatus,
                          property.tenantId ? styles.statusOccupied : styles.statusVacant
                        ]}>
                          {property.tenantId ? "Occupied" : "Vacant"}
                        </Text>
                      </View>
                    </View>
                    {property.imageUri && (
                      <Image 
                        source={{ uri: property.imageUri }} 
                        style={styles.propertyImage}
                        resizeMode="cover"
                      />
                    )}
                  </Pressable>
                  
                  {appCount > 0 && (
                    <Pressable
                      style={styles.applicationBadge}
                      onPress={() => handleApplicationClick(property.propertyId)}
                    >
                      <Text style={styles.applicationBadgeText}>
                        📋 {appCount} Application{appCount > 1 ? 's' : ''}
                      </Text>
                    </Pressable>
                  )}

                  {requiresLease && (
                    <Pressable
                      style={styles.leaseBadge}
                      onPress={() =>
                        router.push({
                          pathname: "/landlord_pages/create_lease",
                          params: { 
                            tenantId: property.tenantId,
                            propertyId: property.propertyId 
                          }
                        })
                      }
                    >
                      <Text style={styles.leaseBadgeText}>
                        ⚠️ Lease Required - Click to Create
                      </Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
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
  content: {
    padding: 20,
  },
  addButton: {
    backgroundColor: '#25979dff',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 5,
    alignItems: "center",
    marginBottom: 20,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
    marginTop: 40,
  },
  emptyContainer: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: "#6b7280",
    textAlign: "center",
  },
  propertiesList: {
    gap: 12,
  },
  propertyCard: {
    backgroundColor: "#fff",
    borderRadius: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  propertyInfo: {
    flex: 1,
    padding: 10,
    paddingLeft: 15,
  },
  propertyName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  propertyAddress: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 8,
  },
  propertyFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  propertyRent: {
    fontSize: 16,
    fontWeight: "600",
    color: '#25979dff',
  },
  propertyStatus: {
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  propertyImage: {
    width: 100,
    height: 100,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
  },
  statusOccupied: {
    backgroundColor: "#dbeafe",
    color: "#1e40af",
  },
  statusVacant: {
    backgroundColor: "#fee2e2",
    color: "#991b1b",
  },
  imageIndicator: {
    marginLeft: 12,
  },
  imageIcon: {
    fontSize: 24,
  },
  propertyWrapper: {
    marginBottom: 12,
  },
  applicationBadge: {
    backgroundColor: "#fef3c7",
    borderWidth: 1,
    borderColor: "#f59e0b",
    borderRadius: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    alignItems: "center",
  },
  applicationBadgeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#92400e",
  },
  leaseBadge: {
    backgroundColor: "#fee2e2",
    borderWidth: 1,
    borderColor: "#ef4444",
    borderRadius: 5,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 8,
    alignItems: "center",
  },
  leaseBadgeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#991b1b",
  },
});