export interface Student {
  id: string;
  academicYear: string;
  semester: string;
  educationLevel: string;
  faculty: string;
  program: string;
  status: string;
  nationality: string;
  createdAt?: string;
}

export interface Lecturer {
  id: string;
  employeeId: string;
  name: string;
  position: string;
  department: string;
  email: string;
  internalPhone: string;
  allowedFaculties: string[]; // Faculties this lecturer is allowed to view
  createdAt?: string;
}

export interface AdminUser {
  id: string;
  employeeId: string;
  name: string;
  position: string;
  department: string;
  email: string;
  internalPhone: string;
  createdAt?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  photoURL?: string;
  role: 'lecturer' | 'admin' | 'guest';
  employeeData?: Lecturer | AdminUser | null;
}
