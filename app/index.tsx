// app/index.tsx
import { router } from "expo-router";
import { useEffect } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { logAllData } from "../utils/dataLogger";

export default function Index() {
  useEffect(() => {
    logAllData(); // This was just to help me debug. You can comment it out if you don't want to get all of the logs.
  }, []);

  return (
    <View style={styles.container}>
      <Image 
        source={require("../assets/images/animal.png")} 
        style={styles.logo}
      />
      <Text style={styles.title}>
        Welcome to <Text style={styles.brandName}>Rent Squirrel</Text>
      </Text>
      <Text style={styles.subtitle}>The Micro Property Managment App.</Text>

      <Pressable 
        onPress={() => router.push("/login")}
        style={styles.primaryButton}
      >
        <Text style={styles.primaryButtonText}>
          Login
        </Text>
      </Pressable>

      <Pressable 
        onPress={() => router.push("/pick_role")}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryButtonText}>
          Create Account
        </Text>
      </Pressable>

      <Text style={styles.sectionTitle}>
        Looking to Apply for an Apartment?
      </Text>
      
      <Pressable 
        onPress={() => router.push("/tenant_pages/application_page")}
        style={styles.tertiaryButton}
      >
        <Text style={styles.tertiaryButtonText}>
          Fill Out an Application
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingBottom: 50,
  },
  logo: {
    width: 150,
    height: 150,
  },
  title: {
    fontSize: 27,
    fontWeight: "700",
    marginBottom: 0,
  },
  brandName: {
    color: '#25979dff',
    fontWeight: "700",
  },
  subtitle: {
    color: '#565656ff',
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#25979dff',
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 5,
    width: '80%',
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  secondaryButton: {
    backgroundColor: "white",
    borderColor: '#25979dff',
    borderWidth: 2,
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 5,
    width: '80%',
  },
  secondaryButtonText: {
    color: '#25979dff',
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: 30,
  },
  tertiaryButton: {
    backgroundColor: "#1f1f1fff",
    paddingVertical: 15,
    paddingHorizontal: 24,
    borderRadius: 5,
    width: '80%',
  },
  tertiaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
});