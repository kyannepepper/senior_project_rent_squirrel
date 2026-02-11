// app/select_role.tsx
import PageHeader from "@/components/PageHeader";
import RoleCard from "@/components/RoleCard";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function SelectRolePage() {
  const handleRoleSelect = (role: string) => {
    // Navigate to next page and pass the role
    if ( role === 'landlord') {
        router.push({
            pathname: "/create_account",
            params: { role: role }
        });
    } else {
        router.push({
            pathname: "/enter_code",
            params: { role: role }
        });
    }
  };

  return (
    <View style={styles.container}>
      <PageHeader title="Pick Role" showBackButton={true} />

      <ScrollView style={styles.content}>
        <Text style={styles.subtitle}>Choose how you'll be using the app</Text>

        <View style={styles.roleContainer}>
    
          <Pressable
            onPress={() => handleRoleSelect("landlord")}
          >
            <RoleCard
              role="Landlord"
              description="Manage properties, tenants, and maintenance requests"
              imageSource={require('../assets/images/landlord.jpg')}
            />
          </Pressable>

          <Pressable
            onPress={() => handleRoleSelect("tenant")}
          >
            <RoleCard
              role="Tenant"
              description="Pay rent and submit maintenance requests"
              imageSource={require('../assets/images/tenant.jpg')}
            />
          </Pressable>

          <Pressable
            onPress={() => handleRoleSelect("maintenance")}
          >
            <RoleCard
              role="Maintenance Worker"
              description="Handles all repair requests and property fixes"
              imageSource={require('../assets/images/maintenance_worker.jpg')}
            />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f2f4",
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: "#fff",
  },
  backButton: {
    alignSelf: "flex-start",
  },
  backText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
  },
  content: {
    flex: 1,
    padding: 20,
  },

  roleContainer: {
    display: 'flex',
    gap: 20,
  },
  subtitle: {
    paddingBottom: 15,
  }
});