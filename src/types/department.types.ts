export interface DepartmentStaff {
  staffId: string;
  name: string;
  email: string;
  phone?: string;
  designation?: string;
}

export interface Department {
  departmentId: string;
  name: string;
  description: string;
  assignedStaff: DepartmentStaff[];
  createdAt: Date | null;
}

export interface DepartmentInput {
  name: string;
  description: string;
  assignedStaff?: DepartmentStaff[];
}
