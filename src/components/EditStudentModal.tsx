import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, Lock, Pencil, Save, X } from 'lucide-react';
import { ApiValidationError, updateStudent } from '../lib/api';
import { validateEditableStudentFields } from '../lib/validation';
import type { SchoolClass, Student, StudentFormErrors, StudentUpdateValues } from '../types';

interface EditStudentModalProps {
  student: Student | null;
  classes: SchoolClass[];
  onClose: () => void;
  onStudentUpdated: (student: Student, message: string) => void;
}

export function EditStudentModal({
  student,
  classes,
  onClose,
  onStudentUpdated,
}: EditStudentModalProps) {
  const [values, setValues] = useState<StudentUpdateValues>({ name: '', classId: '' });
  const [errors, setErrors] = useState<StudentFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!student) {
      return;
    }

    setValues({
      name: student.name,
      classId: String(student.classId),
    });
    setErrors({});
    setIsSubmitting(false);

    const focusTimer = window.setTimeout(() => {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    }, 10);

    return () => window.clearTimeout(focusTimer);
  }, [student]);

  useEffect(() => {
    if (!student) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, isSubmitting, onClose]);

  if (!student) {
    return null;
  }

  function updateField<K extends keyof StudentUpdateValues>(
    field: K,
    value: StudentUpdateValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || errors.general) {
      setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!student) {
      return;
    }

    const clientErrors = validateEditableStudentFields(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const result = await updateStudent(student.id, values);
      onStudentUpdated(result.student, result.message);
    } catch (error) {
      if (error instanceof ApiValidationError) {
        setErrors(error.errors);
      } else {
        setErrors({
          general: 'Unable to update student right now. Please check your connection and try again.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-student-heading"
        className="animate-fade-slide-in w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <Pencil className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="edit-student-heading"
                className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50"
              >
                Edit Student
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update student name or assigned class.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close edit dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 dark:focus-visible:ring-indigo-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5 sm:p-6">
          {errors.general && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
              <span>{errors.general}</span>
            </div>
          )}

          {/* Read-only Admission Number */}
          <div>
            <label
              htmlFor="edit-admission-number"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              <span>Admission number</span>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                Locked
              </span>
            </label>
            <input
              id="edit-admission-number"
              type="text"
              value={student.admissionNumber}
              readOnly
              disabled
              aria-describedby="edit-admission-hint"
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 font-mono text-sm text-slate-500 dark:border-slate-700/80 dark:bg-slate-800/50 dark:text-slate-400"
            />
            <p id="edit-admission-hint" className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Admission numbers are permanent and cannot be edited.
            </p>
          </div>

          {/* Student Name */}
          <div>
            <label
              htmlFor="edit-student-name"
              className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Student name <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">*</span>
            </label>
            <input
              ref={nameInputRef}
              id="edit-student-name"
              name="name"
              type="text"
              required
              value={values.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="e.g. Elena Vance"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'edit-student-name-error' : undefined}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-offset-slate-900 ${
                errors.name
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus-visible:ring-rose-500 dark:border-rose-500/70 dark:bg-rose-500/10 dark:focus:border-rose-400 dark:focus-visible:ring-rose-400'
                  : 'border-slate-200 bg-slate-50/70 focus:border-indigo-500 focus:bg-white focus-visible:ring-indigo-600 dark:border-slate-700 dark:bg-slate-800/80 dark:focus:border-indigo-400 dark:focus:bg-slate-800 dark:focus-visible:ring-indigo-400'
              }`}
            />
            {errors.name && (
              <p
                id="edit-student-name-error"
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.name}</span>
              </p>
            )}
          </div>

          {/* Class */}
          <div>
            <label
              htmlFor="edit-student-class"
              className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              Class <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">*</span>
            </label>
            <select
              id="edit-student-class"
              name="classId"
              required
              value={values.classId}
              onChange={(e) => updateField('classId', e.target.value)}
              aria-invalid={Boolean(errors.classId)}
              aria-describedby={errors.classId ? 'edit-student-class-error' : undefined}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 dark:text-slate-100 dark:focus-visible:ring-offset-slate-900 ${
                errors.classId
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus-visible:ring-rose-500 dark:border-rose-500/70 dark:bg-rose-500/10 dark:focus:border-rose-400 dark:focus-visible:ring-rose-400'
                  : 'border-slate-200 bg-slate-50/70 focus:border-indigo-500 focus:bg-white focus-visible:ring-indigo-600 dark:border-slate-700 dark:bg-slate-800/80 dark:focus:border-indigo-400 dark:focus:bg-slate-800 dark:focus-visible:ring-indigo-400'
              }`}
            >
              <option value="">Select a class...</option>
              {classes.map((cls) => (
                <option key={cls.id} value={String(cls.id)}>
                  {cls.name}
                </option>
              ))}
            </select>
            {errors.classId && (
              <p
                id="edit-student-class-error"
                role="alert"
                className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.classId}</span>
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:shadow-indigo-950/40 dark:hover:bg-indigo-400 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
