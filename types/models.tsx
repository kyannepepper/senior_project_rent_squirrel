export interface User {
  userId: string;
  email: string;
  password: string;
  role: string;
}

export interface Landlord {
  landlordId: string;
  name: string;
  number: string;
  properties?: Property[];
  tenants?: Tenant[];
  maintenanceWorkers?: MaintenanceWorker[];
  payment_type: string;
  payment_description: string;
}

export interface MaintenanceWorker {
    maintenanceId: string;
    name: string;
    number: string;
    email: string;
    maintenanceRequestsAssignedTo?: MaintenanceRequest[];
}

export interface Tenant {
  tenantId: string;
  name: string;
  number: string;
  email: string;
  propertyId: string;
}

export interface Property {
  propertyId: string;
  name: string;
  address: string;
  tenantId: string | null;
  imageUri: string | null;
  landlordId: string;
  rent: number;
}

export interface MaintenanceRequest {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  tenantId: string;
  propertyId: string;
  createdAt: string;
  imageUri: string | null;
  assignedTo: string | null;
}

export interface RentPayment {
  id: string;
  amount: number;
  month: string;
  paidAt: string;
  onTime: string;
  tenantId: string;
  propertyId: string;
  landlordId: string;
  status: 'completed' | 'pending' | 'failed';
}

export interface Application {
  id: string;
  name: string;
  number: string;
  email: string;
  propertyId: string;
  moveInDate: string;
  status: string;
  notes: string;
}

export interface Lease {
    id: string;
    text: string;
    tenantId: string;
    signed: boolean;
}
