export interface SchoolClass {
  id: number;
  name: string;
  code: string;
  academicYear: string;
  studentCount: number;
}

export interface Student {
  id: number;
  name: string;
  admissionNumber: string;
  classId: number;
  className: string;
  classCode: string;
  createdAt: string;
}

export interface DirectoryResponse {
  students: Student[];
  totalCount: number;
  filteredCount: number;
  classes: SchoolClass[];
}

export interface StudentFormValues {
  name: string;
  admissionNumber: string;
  classId: string;
}

export interface StudentUpdateValues {
  name: string;
  classId: string;
}

export interface StudentFormErrors {
  name?: string;
  admissionNumber?: string;
  classId?: string;
  general?: string;
}
