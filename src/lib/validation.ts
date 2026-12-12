import type { StudentFormErrors, StudentFormValues, StudentUpdateValues } from '../types';

const ADMISSION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\-/]*$/;

/**
 * Validates the shared editable student fields (name and classId).
 */
export function validateEditableStudentFields(values: StudentUpdateValues): StudentFormErrors {
  const errors: StudentFormErrors = {};
  const trimmedName = values.name.trim();

  if (!trimmedName) {
    errors.name = 'Student name is required.';
  } else if (trimmedName.length < 2) {
    errors.name = 'Student name must be at least 2 characters.';
  } else if (trimmedName.length > 100) {
    errors.name = 'Student name cannot exceed 100 characters.';
  }

  if (!values.classId) {
    errors.classId = 'Please select a class.';
  }

  return errors;
}

/**
 * Validates all fields required when creating a new student record.
 */
export function validateCreateStudentFields(values: StudentFormValues): StudentFormErrors {
  const errors = validateEditableStudentFields(values);
  const trimmedAdmission = values.admissionNumber.trim();

  if (!trimmedAdmission) {
    errors.admissionNumber = 'Admission number is required.';
  } else if (trimmedAdmission.length < 3) {
    errors.admissionNumber = 'Admission number must be at least 3 characters.';
  } else if (!ADMISSION_PATTERN.test(trimmedAdmission)) {
    errors.admissionNumber =
      'Use only letters, numbers, hyphens, or slashes (for example, ADM-1009).';
  }

  return errors;
}
