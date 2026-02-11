// utils/accountUtils.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { Landlord, MaintenanceWorker, User } from "../types/models";

// Generate a random 5-digit code
const generate5DigitCode = (): string => {
  return Math.floor(10000 + Math.random() * 90000).toString();
};

// Check if landlord code already exists
const isLandlordCodeUnique = async (code: string): Promise<boolean> => {
  const existingLandlords = await AsyncStorage.getItem("@landlords");
  if (!existingLandlords) return true;
  
  const landlords: Landlord[] = JSON.parse(existingLandlords);
  return !landlords.some(l => l.landlordId === code);
};

// Check if maintenance code already exists
const isMaintenanceCodeUnique = async (code: string): Promise<boolean> => {
  const existingMaintenance = await AsyncStorage.getItem("@maintenance_workers");
  if (!existingMaintenance) return true;
  
  const workers: MaintenanceWorker[] = JSON.parse(existingMaintenance);
  return !workers.some(w => w.maintenanceId === code);
};

export const createLandlordAccount = async (
  name: string,
  number: string,
  email: string,
  password: string
): Promise<User> => {
  // Generate unique 5-digit code for both userId and landlordId
  let landlordCode = generate5DigitCode();
  while (!(await isLandlordCodeUnique(landlordCode))) {
    landlordCode = generate5DigitCode();
  }

  // Hash the password
  const hashedPassword = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password.trim()
  );

  // Create User with 5-digit code as userId
  const newUser: User = {
    userId: landlordCode,
    email: email.trim(),
    password: hashedPassword,
    role: "landlord",
  };

  // Create Landlord with same 5-digit code
  const newLandlord: Landlord = {
    landlordId: landlordCode,
    name: name.trim(),
    number: number.trim(),
    properties: [],
    tenants: [],
    maintenanceWorkers: [],
    payment_type: "",
    payment_description: "",
  };

  // Save User
  const existingUsers = await AsyncStorage.getItem("@users");
  const users: User[] = existingUsers ? JSON.parse(existingUsers) : [];
  users.push(newUser);
  await AsyncStorage.setItem("@users", JSON.stringify(users));

  // Save Landlord
  const existingLandlords = await AsyncStorage.getItem("@landlords");
  const landlords: Landlord[] = existingLandlords ? JSON.parse(existingLandlords) : [];
  landlords.push(newLandlord);
  await AsyncStorage.setItem("@landlords", JSON.stringify(landlords));

  return newUser;
};

export const createTenantAccount = async (
  name: string,
  number: string,
  email: string,
  password: string,
  tenantId: string
): Promise<User> => {
  // Hash the password
  const hashedPassword = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password.trim()
  );

  // Create User with tenantId as userId (tenant already exists with this ID)
  const newUser: User = {
    userId: tenantId,
    email: email.trim(),
    password: hashedPassword,
    role: "tenant",
  };

  // Save User
  const existingUsers = await AsyncStorage.getItem("@users");
  const users: User[] = existingUsers ? JSON.parse(existingUsers) : [];
  users.push(newUser);
  await AsyncStorage.setItem("@users", JSON.stringify(users));

  // Note: Tenant already exists in @tenants (created when application was accepted)
  // We just created the User account so they can login

  return newUser;
};

export const createMaintenanceAccount = async (
  name: string,
  number: string,
  email: string,
  password: string,
  landlordId: string
): Promise<User> => {
  // Generate unique 5-digit code for both userId and maintenanceId
  let maintenanceCode = generate5DigitCode();
  while (!(await isMaintenanceCodeUnique(maintenanceCode))) {
    maintenanceCode = generate5DigitCode();
  }

  // Hash the password
  const hashedPassword = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password.trim()
  );

  // Create User with 5-digit code as userId
  const newUser: User = {
    userId: maintenanceCode,
    email: email.trim(),
    password: hashedPassword,
    role: "maintenance",
  };

  // Create Maintenance Worker with same 5-digit code
  const newMaintenanceWorker: MaintenanceWorker = {
    maintenanceId: maintenanceCode,
    name: name.trim(),
    number: number.trim(),
    email: email.trim(),
    maintenanceRequestsAssignedTo: [],
  };

  // Save User
  const existingUsers = await AsyncStorage.getItem("@users");
  const users: User[] = existingUsers ? JSON.parse(existingUsers) : [];
  users.push(newUser);
  await AsyncStorage.setItem("@users", JSON.stringify(users));

  // Save Maintenance Worker
  const existingMaintenance = await AsyncStorage.getItem("@maintenance_workers");
  const workers: MaintenanceWorker[] = existingMaintenance ? JSON.parse(existingMaintenance) : [];
  workers.push(newMaintenanceWorker);
  await AsyncStorage.setItem("@maintenance_workers", JSON.stringify(workers));

  // Add maintenance worker to landlord's list
  const landlordsRaw = await AsyncStorage.getItem("@landlords");
  if (landlordsRaw) {
    const landlords: Landlord[] = JSON.parse(landlordsRaw);
    const landlord = landlords.find(l => l.landlordId === landlordId);
    
    if (landlord) {
      if (!landlord.maintenanceWorkers) {
        landlord.maintenanceWorkers = [];
      }
      landlord.maintenanceWorkers.push(newMaintenanceWorker);
      await AsyncStorage.setItem("@landlords", JSON.stringify(landlords));
    }
  }

  return newUser;
};