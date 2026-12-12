import type {
  DirectoryResponse,
  Student,
  StudentFormErrors,
  StudentFormValues,
  StudentUpdateValues,
} from '../types';

export class ApiValidationError extends Error {
  errors: StudentFormErrors;
  status: number;

  constructor(message: string, errors: StudentFormErrors, status: number) {
    super(message);
    this.errors = errors;
    this.status = status;
  }
}

async function parseStudentMutationResponse(
  response: Response,
  fallbackErrorMessage: string,
  fallbackSuccessMessage: string
): Promise<{ message: string; student: Student }> {
  const data = (await response.json()) as {
    message?: string;
    errors?: StudentFormErrors;
    student?: Student;
  };

  if (!response.ok) {
    throw new ApiValidationError(
      data.message || fallbackErrorMessage,
      data.errors || { general: data.message || fallbackErrorMessage },
      response.status
    );
  }

  return {
    message: data.message || fallbackSuccessMessage,
    student: data.student!,
  };
}

/**
 * Fetches the student directory along with class counts, applying optional
 * search query and class filter together.
 */
export async function fetchDirectory(
  params: { search: string; classId: string },
  signal?: AbortSignal
): Promise<DirectoryResponse> {
  const query = new URLSearchParams();
  if (params.search.trim()) {
    query.set('search', params.search.trim());
  }
  if (params.classId && params.classId !== 'all') {
    query.set('classId', params.classId);
  }

  const queryString = query.toString();
  const url = queryString ? `/api/students?${queryString}` : '/api/students';
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error('Unable to load the student directory. Please try again.');
  }

  return response.json() as Promise<DirectoryResponse>;
}

/**
 * Submits a new student record to the backend API and throws structured
 * field-level errors on validation or duplicate-admission conflicts.
 */
export async function createStudent(
  values: StudentFormValues
): Promise<{ message: string; student: Student }> {
  const response = await fetch('/api/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: values.name,
      admissionNumber: values.admissionNumber,
      classId: values.classId ? Number(values.classId) : null,
    }),
  });

  return parseStudentMutationResponse(
    response,
    'Could not save student.',
    'Student added to directory.'
  );
}

/**
 * Updates an existing student's editable fields (name and class).
 */
export async function updateStudent(
  id: number,
  values: StudentUpdateValues
): Promise<{ message: string; student: Student }> {
  const response = await fetch(`/api/students/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: values.name,
      classId: values.classId ? Number(values.classId) : null,
    }),
  });

  return parseStudentMutationResponse(
    response,
    'Could not update student.',
    'Student record updated.'
  );
}

/**
 * Permanently removes a student record from the directory.
 */
export async function deleteStudent(
  id: number
): Promise<{ message: string; student: Student }> {
  const response = await fetch(`/api/students/${id}`, {
    method: 'DELETE',
  });

  return parseStudentMutationResponse(
    response,
    'Could not delete student.',
    'Student removed from directory.'
  );
}
