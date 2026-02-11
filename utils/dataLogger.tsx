// utils/dataLogger.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export const logAllData = async () => {
  console.log("========== DATA LOG ==========");
  
  try {
    // Log Users
    const usersRaw = await AsyncStorage.getItem("@users");
    const users = usersRaw ? JSON.parse(usersRaw) : [];
    console.log("\n📧 USERS:", users.length);
    users.forEach((user: any) => {
      console.log(`  - ${user.email} (${user.role}) [ID: ${user.userId}]`);
    });

    // Log Landlords
    const landlordsRaw = await AsyncStorage.getItem("@landlords");
    const landlords = landlordsRaw ? JSON.parse(landlordsRaw) : [];
    console.log("\n👔 LANDLORDS:", landlords.length);
    landlords.forEach((landlord: any) => {
      console.log(`  - ${landlord.name} | ${landlord.number}`);
      console.log(`    ID: ${landlord.landlordId}`);
      console.log(`    Properties: ${landlord.properties?.length || 0}`);
      console.log(`    Tenants: ${landlord.tenants?.length || 0}`);
      console.log(`    Maintenance Workers: ${landlord.maintenanceWorkers?.length || 0}`);
      console.log(`    Payment Type: ${landlord.payment_type || "N/A"}`);
      console.log(`    Payment Description: ${landlord.payment_description || "N/A"}`);
    });

    // Log Tenants
    const tenantsRaw = await AsyncStorage.getItem("@tenants");
    const tenants = tenantsRaw ? JSON.parse(tenantsRaw) : [];
    console.log("\n🏠 TENANTS:", tenants.length);
    tenants.forEach((tenant: any) => {
      console.log(`  - ${tenant.name} | ${tenant.email} | ${tenant.number}`);
      console.log(`    ID: ${tenant.tenantId}`);
      console.log(`    Property ID: ${tenant.propertyId || "None"}`);
    });

    // Log Maintenance Workers
    const maintenanceRaw = await AsyncStorage.getItem("@maintenance_workers");
    const maintenanceWorkers = maintenanceRaw ? JSON.parse(maintenanceRaw) : [];
    console.log("\n🔧 MAINTENANCE WORKERS:", maintenanceWorkers.length);
    maintenanceWorkers.forEach((worker: any) => {
      console.log(`  - ${worker.name} | ${worker.email} | ${worker.number}`);
      console.log(`    ID: ${worker.maintenanceId}`);
      console.log(`    Assigned Properties: ${worker.propertiesAssignedTo?.length || 0}`);
    });

    // Log Properties
    const propertiesRaw = await AsyncStorage.getItem("@properties");
    const properties = propertiesRaw ? JSON.parse(propertiesRaw) : [];
    console.log("\n🏢 PROPERTIES:", properties.length);
    properties.forEach((property: any) => {
      console.log(`  - ${property.name} | ${property.address}`);
      console.log(`    ID: ${property.propertyId}`);
      console.log(`    Rent: $${property.rent}`);
      console.log(`    Landlord ID: ${property.landlordId}`);
      console.log(`    Tenant ID: ${property.tenantId || "Vacant"}`);
    });

    // Log Applications
    const applicationsRaw = await AsyncStorage.getItem("@applications");
    const applications = applicationsRaw ? JSON.parse(applicationsRaw) : [];
    console.log("\n📋 APPLICATIONS:", applications.length);
    applications.forEach((app: any) => {
      console.log(`  - ${app.name} | ${app.email}`);
      console.log(`    ID: ${app.id}`);
      console.log(`    Property ID: ${app.propertyId}`);
      console.log(`    Status: ${app.status}`);
      console.log(`    Move-in Date: ${app.moveInDate}`);
    });

    // Log Leases
    const leasesRaw = await AsyncStorage.getItem("@lease");
    const leases = leasesRaw ? JSON.parse(leasesRaw) : [];
    console.log("\n📋 LEASES:", leases.length);
    leases.forEach((lease: any) => {
      console.log(`  - ${lease.id}`);
      console.log(`    Tenant ID: ${lease.tenantId}`);
      console.log(`    Text: ${lease.text}`);
      console.log(`    Is Signed: ${lease.signed}`);
    });

    console.log("\n========== END LOG ==========\n");
  } catch (error) {
    console.error("Error logging data:", error);
  }
};