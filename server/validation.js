const ADMISSION_NUMBER_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\-/]*$/;

function normalizeName(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

function normalizeAdmissionNumber(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : '';
}

function validateNameField(rawName, errors) {
  if (!rawName) {
    errors.name = 'Student name is required.';
  } else if (rawName.length < 2) {
    errors.name = 'Student name must be at least 2 characters.';
  } else if (rawName.length > 100) {
    errors.name = 'Student name cannot exceed 100 characters.';
  }
}

function validateClassField(rawClassId, db, errors) {
  const parsedClassId =
    rawClassId === '' || rawClassId === null || rawClassId === undefined ? NaN : Number(rawClassId);

  if (!Number.isInteger(parsedClassId) || parsedClassId <= 0) {
    errors.classId = 'Please select a class.';
    return null;
  }

  const matchedClass = db.prepare('SELECT id, name, code FROM classes WHERE id = ?').get(parsedClassId);
  if (!matchedClass) {
    errors.classId = 'Selected class does not exist.';
    return null;
  }

  return matchedClass;
}

/**
 * Validates and normalizes incoming student creation data against field rules
 * and database constraints (valid class reference + unique admission number).
 */
export function validateStudentInput(payload, db) {
  const errors = {};

  const rawName = normalizeName(payload?.name);
  const rawAdmission = normalizeAdmissionNumber(payload?.admissionNumber);

  validateNameField(rawName, errors);

  if (!rawAdmission) {
    errors.admissionNumber = 'Admission number is required.';
  } else if (rawAdmission.length < 3 || rawAdmission.length > 32) {
    errors.admissionNumber = 'Admission number must be between 3 and 32 characters.';
  } else if (!ADMISSION_NUMBER_PATTERN.test(rawAdmission)) {
    errors.admissionNumber =
      'Use only letters, numbers, hyphens, or slashes (for example, ADM-1009).';
  }

  const matchedClass = validateClassField(payload?.classId, db, errors);

  let isDuplicate = false;
  if (!errors.admissionNumber) {
    const existing = db
      .prepare('SELECT id, full_name FROM students WHERE admission_number = ? COLLATE NOCASE')
      .get(rawAdmission);
    if (existing) {
      isDuplicate = true;
      errors.admissionNumber = `Admission number "${rawAdmission}" is already assigned to ${existing.full_name}.`;
    }
  }

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    statusCode: valid ? 200 : isDuplicate && Object.keys(errors).length === 1 ? 409 : 400,
    errors,
    sanitized: {
      name: rawName,
      admissionNumber: rawAdmission,
      classId: matchedClass ? matchedClass.id : null,
    },
  };
}

/**
 * Validates incoming student update data. Only name and classId are editable;
 * attempts to change admissionNumber are rejected.
 */
export function validateStudentUpdateInput(payload, existingStudent, db) {
  const errors = {};

  const rawName = normalizeName(payload?.name);
  validateNameField(rawName, errors);

  if (payload && Object.prototype.hasOwnProperty.call(payload, 'admissionNumber')) {
    const incomingAdmission = normalizeAdmissionNumber(payload.admissionNumber);
    if (incomingAdmission !== String(existingStudent.admission_number).toUpperCase()) {
      errors.admissionNumber = 'Admission number cannot be edited.';
    }
  }

  const matchedClass = validateClassField(payload?.classId, db, errors);

  const valid = Object.keys(errors).length === 0;
  return {
    valid,
    statusCode: valid ? 200 : 400,
    errors,
    sanitized: {
      name: rawName,
      classId: matchedClass ? matchedClass.id : null,
    },
  };
}
