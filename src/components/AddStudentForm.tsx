import { useState, type FormEvent, type RefObject } from 'react';
import { AlertCircle, CheckCircle2, Loader2, UserPlus } from 'lucide-react';
import { ApiValidationError, createStudent } from '../lib/api';
import { validateCreateStudentFields } from '../lib/validation';
import type { SchoolClass, Student, StudentFormErrors, StudentFormValues } from '../types';

interface AddStudentFormProps {
  classes: SchoolClass[];
  nameInputRef: RefObject<HTMLInputElement | null>;
  onStudentCreated: (student: Student, message: string) => void;
}

const INITIAL_VALUES: StudentFormValues = {
  name: '',
  admissionNumber: '',
  classId: '',
};

export function AddStudentForm({
  classes,
  nameInputRef,
  onStudentCreated,
}: AddStudentFormProps) {
  const [values, setValues] = useState<StudentFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<StudentFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function updateField<K extends keyof StudentFormValues>(field: K, value: StudentFormValues[K]) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field] || errors.general) {
      setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
    }
    if (successMessage) {
      setSuccessMessage(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage(null);

    const clientErrors = validateCreateStudentFields(values);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const result = await createStudent(values);
      setValues(INITIAL_VALUES);
      setSuccessMessage(result.message);
      onStudentCreated(result.student, result.message);
    } catch (error) {
      if (error instanceof ApiValidationError) {
        setErrors(error.errors);
      } else {
        setErrors({
          general: 'Unable to save student right now. Please check your connection and try again.',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="add-student-section"
      aria-labelledby="add-student-heading"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900/90 lg:sticky lg:top-24"
    >
      <div className="border-b border-slate-100 p-4 dark:border-slate-800 sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="add-student-heading"
              className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              Add Student
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Create a new enrollment record in the directory.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-4 sm:p-6">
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

        {successMessage && (
          <div
            role="status"
            className="animate-fade-slide-in flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Student Name */}
        <div>
          <label
            htmlFor="student-name"
            className="mb-1.5 flex items-center justify-between text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            <span>
              Student name <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">*</span>
            </span>
          </label>
          <input
            ref={nameInputRef}
            id="student-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            value={values.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="e.g. Elena Vance"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'student-name-error' : undefined}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-offset-slate-900 ${
              errors.name
                ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus-visible:ring-rose-500 dark:border-rose-500/70 dark:bg-rose-500/10 dark:focus:border-rose-400 dark:focus-visible:ring-rose-400'
                : 'border-slate-200 bg-slate-50/70 focus:border-indigo-500 focus:bg-white focus-visible:ring-indigo-600 dark:border-slate-700 dark:bg-slate-800/80 dark:focus:border-indigo-400 dark:focus:bg-slate-800 dark:focus-visible:ring-indigo-400'
            }`}
          />
          {errors.name && (
            <p
              id="student-name-error"
              role="alert"
              className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        {/* Admission Number */}
        <div>
          <label
            htmlFor="admission-number"
            className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Admission number <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">*</span>
          </label>
          <input
            id="admission-number"
            name="admissionNumber"
            type="text"
            required
            value={values.admissionNumber}
            onChange={(e) => updateField('admissionNumber', e.target.value)}
            placeholder="e.g. ADM-1009"
            aria-invalid={Boolean(errors.admissionNumber)}
            aria-describedby={
              errors.admissionNumber ? 'admission-number-error' : 'admission-number-hint'
            }
            className={`w-full rounded-xl border px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-offset-slate-900 ${
              errors.admissionNumber
                ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus-visible:ring-rose-500 dark:border-rose-500/70 dark:bg-rose-500/10 dark:focus:border-rose-400 dark:focus-visible:ring-rose-400'
                : 'border-slate-200 bg-slate-50/70 focus:border-indigo-500 focus:bg-white focus-visible:ring-indigo-600 dark:border-slate-700 dark:bg-slate-800/80 dark:focus:border-indigo-400 dark:focus:bg-slate-800 dark:focus-visible:ring-indigo-400'
            }`}
          />
          {errors.admissionNumber ? (
            <p
              id="admission-number-error"
              role="alert"
              className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.admissionNumber}</span>
            </p>
          ) : (
            <p id="admission-number-hint" className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Must be unique across the school (e.g. ADM-1009).
            </p>
          )}
        </div>

        {/* Class */}
        <div>
          <label
            htmlFor="student-class"
            className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-200"
          >
            Class <span className="text-rose-600 dark:text-rose-400" aria-hidden="true">*</span>
          </label>
          <select
            id="student-class"
            name="classId"
            required
            value={values.classId}
            onChange={(e) => updateField('classId', e.target.value)}
            aria-invalid={Boolean(errors.classId)}
            aria-describedby={errors.classId ? 'student-class-error' : undefined}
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
              id="student-class-error"
              role="alert"
              className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.classId}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:shadow-indigo-950/40 dark:hover:bg-indigo-400 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Saving student...</span>
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>Add Student</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
