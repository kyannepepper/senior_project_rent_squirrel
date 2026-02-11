// app/landlord_pages/applications_list.tsx
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { Application, Property } from "../../types/models";


export default function ApplicationsListPage() {
  const { propertyId } = useLocalSearchParams();
  const { currentUser } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadApplications();
  }, [currentUser, propertyId]);

  const loadApplications = async () => {
    try {
      const applicationsRaw = await AsyncStorage.getItem("@applications");
      if (applicationsRaw) {
        const allApplications: Application[] = JSON.parse(applicationsRaw);
        if (propertyId) {
          const propertyApps = allApplications.filter(
            app => app.propertyId === propertyId && app.status === "pending"
          );
          setApplications(propertyApps);
        } else {
          // No propertyId passed: show pending applications for all properties owned by the current landlord
          if (!currentUser?.userId) {
            setApplications([]);
            return;
          }

          const propertiesRaw = await AsyncStorage.getItem("@properties");
          const properties: Property[] = propertiesRaw ? JSON.parse(propertiesRaw) : [];
          const landlordPropertyIds = properties
            .filter(p => p.landlordId === currentUser.userId)
            .map(p => p.propertyId);

          const propertyApps = allApplications.filter(
            app => landlordPropertyIds.includes(app.propertyId) && app.status === "pending"
          );
          setApplications(propertyApps);
        }
      }
    } catch (error) {
      console.error("Error loading applications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
                                   
      <PageHeader title="Applications"/>

      <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: "#f1f2f4" }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      extraScrollHeight={150}
      enableOnAndroid={true}
          >

      <View style={styles.content}>
        {isLoading ? (
          <Text style={styles.loadingText}>Loading applications...</Text>
        ) : applications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Image style={{height: 40, width: 40, marginBottom: 20}} source={require('../../assets/images/application.png')} />
            <Text style={styles.emptyTitle}>No Applications</Text>
            <Text style={styles.emptyText}>
              No pending applications for this property
            </Text>
          </View>
        ) : (
          <View style={styles.applicationsList}>
            {applications.map((app) => (
              <Pressable
                key={app.id}
                style={styles.applicationCard}
                onPress={() =>
                  router.push({
                    pathname: "/landlord_pages/application_details",
                    params: { applicationId: app.id }
                  })
                }
              >
                <View style={styles.applicationInfo}>
                  <Text style={styles.applicantName}>{app.name}</Text>
                  <Text style={styles.applicantContact}>{app.email}</Text>
                  <Text style={styles.applicantContact}>{app.number}</Text>
                  <Text style={styles.moveInDate}>
                    Move-in: {app.moveInDate}
                  </Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </Pressable>
            ))}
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
  applicationsList: {
    gap: 12,
  },
  applicationCard: {
    backgroundColor: "#fff",
    borderRadius: 5,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  applicationInfo: {
    flex: 1,
  },
  applicantName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  applicantContact: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 2,
  },
  moveInDate: {
    fontSize: 14,
    fontWeight: "600",
    color: '#25979dff',
    marginTop: 4,
  },
  arrow: {
    fontSize: 24,
    color: "#9ca3af",
  },
});