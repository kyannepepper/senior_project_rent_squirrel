// app/login.tsx
import PageHeader from "@/components/PageHeader";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useAuth } from "../context/AuthContext";
import { User } from "../types/models";

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    setIsLoggingIn(true);

    try {
      // Admin backdoor: if email and password are both 'admin', go to admin screen
      if (email.trim() === "admin" && password === "admin") {
        setIsLoggingIn(false);
        router.replace("/admin");
        return;
      }
      // Hash the entered password
      const hashedPassword = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password.trim()
      );
      console.log("Password successfully hashed")

      // Get all users
      const usersRaw = await AsyncStorage.getItem("@users");
      console.log("All Users", usersRaw)
      if (!usersRaw) {
        Alert.alert("Error", "No users found. Please create an account.");
        setIsLoggingIn(false);
        return;
      }

      const users: User[] = JSON.parse(usersRaw);
      console.log("All Users", users)
      // Find user by email and password
      const user = users.find(
        (u) => u.email === email.trim() && u.password === hashedPassword
      );

      if (user) {
        console.log(user)
        // Save user to context and AsyncStorage
        await login(user);

        // Navigate based on role
        if (user.role === "landlord") {
            console.log("USer is A LAndlord")
          router.replace("/landlord_pages");
        } else if (user.role === "tenant") {
          router.replace("/tenant_pages");
        } else if (user.role === "maintenance") {
          router.replace("/maintenance_pages");
        }
      } else {
        Alert.alert("Login Failed", "Invalid email or password");
      }
    } catch (error) {
      console.error("Login error:", error);
      Alert.alert("Error", "An error occurred during login");
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
  <View style={{ flex: 1, backgroundColor: "#f1f2f4" }}>
    {/* Fixed Header */}
    <PageHeader title="Login" showBackButton={true} />

    {/* Keyboard Avoiding Wrapper */}
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: "#f1f2f4" }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      extraScrollHeight={150}
      enableOnAndroid={true}
    >

        <Image 
          source={require("../assets/images/animal.png")} 
          style={{ width: 100, height: 100 }}
        />

        <Text style={styles.title}>Welcome Back</Text>
        <Text style={styles.subtitle}>Sign in to your account</Text>

        <View style={styles.form}>
          {/* Email */}
          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry
            />
          </View>

          {/* Buttons */}
          <Pressable
            style={[styles.loginButton, isLoggingIn && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoggingIn}
          >
            <Text style={styles.loginButtonText}>
              {isLoggingIn ? "Logging in..." : "Login"}
            </Text>
          </Pressable>

          <Pressable
            style={styles.createAccountButton}
            onPress={() => router.push("/pick_role")}
          >
            <Text style={styles.createAccountText}>
              Don't have an account? <Text style={styles.createAccountLink}>Sign up</Text>
            </Text>
          </Pressable>
        </View>
    </KeyboardAwareScrollView>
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
    alignItems: "center",
    paddingTop: 60,
  },
  icon: {
    fontSize: 64,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#6b7280",
    marginBottom: 40,
  },
  form: {
    width: "100%",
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
    padding: 16,
    fontSize: 16,
  },
  loginButton: {
    backgroundColor: '#25979dff',
    padding: 16,
    borderRadius: 5,
    alignItems: "center",
    marginTop: 10,
  },
  loginButtonDisabled: {
    backgroundColor: "#9ca3af",
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  createAccountButton: {
    marginTop: 20,
    alignItems: "center",
  },
  createAccountText: {
    fontSize: 14,
    color: "#6b7280",
  },
  createAccountLink: {
    color: '#25979dff',
    fontWeight: "600",
  },
});