// ============================================================
// GLOBAL TYPES
// ============================================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; message: string }>;
  };
}

// Auth
export interface User {
  id: string;
  username: string;
  fullName: string;
  department?: string;
  avatarUrl?: string;
  isSuperAdmin: boolean;
  lastLoginAt?: string;
  status: 'ACTIVE' | 'BLOCKED';
  roles: Role[];
  permissions?: Record<string, Permission>;
  createdAt: string;
}

export interface Permission {
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface Role {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  userCount?: number;
  permissions?: RolePermission[];
}

export interface RolePermission {
  moduleId: string;
  moduleKey: string;
  moduleName: string;
  canView: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

// Customer
export interface Customer {
  id: string;
  fullName: string;
  company?: string;
  phone?: string;
  address?: string;
  status: 'LEAD' | 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  tags: string[];
  notes?: string;
  owner: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  dealsCount?: number;
  tasksCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerTimeline {
  id: string;
  action: string;
  description?: string;
  user: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  createdAt: string;
}

// Deal
export type DealStage = 'LEAD' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';

export interface Deal {
  id: string;
  title: string;
  value: number;
  currency: string;
  stage: DealStage;
  probability: number;
  expectedCloseDate?: string;
  notes?: string;
  customer: Pick<Customer, 'id' | 'fullName' | 'company'>;
  owner: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  createdAt: string;
}

// Task
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED';

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: TaskPriority;
  status: TaskStatus;
  reminderAt?: string;
  assignedTo: Pick<User, 'id' | 'fullName' | 'avatarUrl'>;
  createdBy: Pick<User, 'id' | 'fullName'>;
  customer?: Pick<Customer, 'id' | 'fullName' | 'company'>;
  deal?: Pick<Deal, 'id' | 'title'>;
  createdAt: string;
}

// Meeting
export interface Meeting {
  id: string;
  title: string;
  description?: string;
  dateTime: string;
  location?: string;
  onlineLink?: string;
  createdBy: Pick<User, 'id' | 'fullName'>;
  attendees: Array<{ user: Pick<User, 'id' | 'fullName' | 'avatarUrl'> }>;
  createdAt: string;
}

// Module
export interface Module {
  id: string;
  key: string;
  name: string;
  icon?: string;
  order: number;
  isActive: boolean;
}

// Auth state
export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
}

// Extended user with permissions (from /auth/me)
export interface UserWithPermissions extends User {
  permissions: Record<string, Permission>;
}
