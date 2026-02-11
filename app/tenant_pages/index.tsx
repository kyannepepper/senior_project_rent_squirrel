import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { Lease, Tenant } from "../../types/models";

export default function TenantIndexScreen() {
  const { currentUser } = useAuth();
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [lease, setLease] = useState<Lease | null>(null);
  const [leaseStatus, setLeaseStatus] = useState<'no-lease' | 'action-required' | 'signed' | 'loading'>('loading');
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadTenant();
    }, [])
  );

  const loadTenant = async () => {
    try {
      const tenantsRaw = await AsyncStorage.getItem("@tenants");
      if (tenantsRaw && currentUser?.userId) {
        const tenants: Tenant[] = JSON.parse(tenantsRaw);
        const current = tenants.find(t => t.email === currentUser.email);
        setTenant(current || null);

        // Load lease status
        if (current) {
          const leasesRaw = await AsyncStorage.getItem("@leases");
          if (leasesRaw) {
            const leases: Lease[] = JSON.parse(leasesRaw);
            const tenantLease = leases.find(l => l.tenantId === current.tenantId);
            setLease(tenantLease || null);

            if (tenantLease) {
              setLeaseStatus(tenantLease.signed ? 'signed' : 'action-required');
            } else {
              setLeaseStatus('no-lease');
            }
          } else {
            setLeaseStatus('no-lease');
          }
        }
      }
    } catch (error) {
      console.error("Error loading tenant:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getLeaseButtonStyle = () => {
    switch (leaseStatus) {
      case 'action-required':
        return { backgroundColor: "#fee2e2", borderColor: "#ef4444", borderWidth: 2 };
      case 'signed':
        return { backgroundColor: "#dcfce7" };
      default:
        return { backgroundColor: "#fff" };
    }
  };

  const getLeaseButtonDescription = () => {
    switch (leaseStatus) {
      case 'action-required':
        return "⚠️ Action Required - Please sign your lease";
      case 'signed':
        return "View Lease";
      case 'no-lease':
        return "Waiting on landlord to create the lease";
      default:
        return "Loading lease status...";
    }
  };

  const handleLeasePress = () => {
    if (leaseStatus === 'no-lease' || leaseStatus === 'loading') {
      return; // Can't navigate if no lease or still loading
    }

    if (leaseStatus === 'signed') {
      // Navigate to view lease page
      router.push({
        pathname: "/tenant_pages/view_lease",
        params: { tenantId: tenant?.tenantId }
      });
    } else {
      // Navigate to sign lease page
      router.push({
        pathname: "/tenant_pages/sign_lease",
        params: { tenantId: tenant?.tenantId }
      });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back</Text>
        <Text style={styles.name}>{tenant?.name || "Tenant"}</Text>
      </View>
      <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu</Text>

          {/* Lease Button */}
          <Pressable
            style={styles.menuButton}
            onPress={handleLeasePress}
            disabled={leaseStatus === 'no-lease' || leaseStatus === 'loading'}
          >
            <View>
              <Image style={styles.menuImages} source={require('../../assets/images/contract.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Lease</Text>
              <Text style={[styles.buttonDescription, leaseStatus === 'action-required' && { fontWeight: '600', color: '#dc2626' }]}>
                {getLeaseButtonDescription()}
              </Text>
            </View>
            {(leaseStatus === 'action-required' || leaseStatus === 'signed') && <Text style={styles.arrow}>›</Text>}
          </Pressable>

          {/* Rent Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/tenant_pages/rent")}
          >
             <View>
              <Image style={styles.menuImages} source={require('../../assets/images/pay.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Rent</Text>
              <Text style={styles.buttonDescription}>
                View and manage rent payments
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>

          {/* Maintenance Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/tenant_pages/maintenance")}
          >
             <View>
              <Image style={styles.menuImages} source={require('../../assets/images/wrench.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Maintenance</Text>
              <Text style={styles.buttonDescription}>
                Submit and track maintenance requests
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>

          {/* Settings Button */}
          <Pressable
            style={styles.menuButton}
            onPress={() => router.push("/tenant_pages/tenant_settings")}
          >
             <View>
              <Image style={styles.menuImages} source={require('../../assets/images/gear.png')} />
            </View>
            <View style={styles.buttonContent}>
              <Text style={styles.buttonTitle}>Settings</Text>
              <Text style={styles.buttonDescription}>
                Manage your account settings
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        </View>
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
    paddingBottom: 32,
    backgroundColor: "#fff",
  },
  greeting: {
    fontSize: 16,
    color: "#6b7280",
    fontWeight: "500",
  },
  name: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
    marginTop: 4,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6b7280",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  menuButton: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  buttonIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    fontSize: 24,
  },
  buttonContent: {
    flex: 1,
  },
  buttonTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  buttonDescription: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 2,
  },
  arrow: {
    fontSize: 24,
    color: "#d1d5db",
  },
  footer: {
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  menuImages: {
    height: 30,
    width: 30,
  },
});
