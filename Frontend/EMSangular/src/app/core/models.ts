export type Role = 'admin' | 'manager' | 'employee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  employee: { profileImage: string | null } | null;
}

export interface Department {
  _id: string;
  name: string;
  description?: string;
  isActive: boolean;
  employeeCount?: number;
}

export interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  age?: number;
  designation: string;
  salary?: number;
  joiningDate: string;
  profileImage: string | null;
  department: { _id: string; name: string } | null;
  user: { _id: string; role: Role; isActive: boolean; isInvitationAccepted: boolean } | null;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  totalDepartments: number;
  departmentStats: { departmentName: string; totalEmployees: number }[];
  monthlyJoins: { month: string; count: number }[];
  recentJoiners: Employee[];
}
