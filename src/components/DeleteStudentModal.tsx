import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Trash2, X } from 'lucide-react';
import { ApiValidationError, deleteStudent } from '../lib/api';
import type { Student } from '../types';

interface DeleteStudentModalProps {
  student: Student | null;
  onClose: () => void;
  onStudentDeleted: (student: Student, message: string) => void;
}

export function DeleteStudentModal({
  student,
  onClose,
  onStudentDeleted,
}: DeleteStudentModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!student) {
      return;
    }

    setIsDeleting(false);
    setErrorMessage(null);

    const focusTimer = window.setTimeout(() => {
      cancelButtonRef.current?.focus();
    }, 10);

    return () => window.clearTimeout(focusTimer);
  }, [student]);

  useEffect(() => {
    if (!student) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isDeleting) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, isDeleting, onClose]);

  if (!student) {
    return null;
  }

  async function handleConfirmDelete() {
    if (!student) {
      return;
    }

    setIsDeleting(true);
    setErrorMessage(null);

    try {
      const result = await deleteStudent(student.id);
      onStudentDeleted(result.student, result.message);
    } catch (error) {
      if (error instanceof ApiValidationError) {
        setErrorMessage(error.errors.general || error.message);
      } else {
        setErrorMessage(
          'Unable to delete student right now. Please check your connection and try again.'
        );
      }
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isDeleting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-student-heading"
        className="animate-fade-slide-in w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="delete-student-heading"
                className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50"
              >
                Delete Student
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Confirm permanent removal from the directory.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close delete dialog"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 p-5 sm:p-6">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <p className="text-sm text-slate-600 dark:text-slate-300">
            Are you sure you want to remove this student record? This action cannot be undone.
          </p>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-700/80 dark:bg-slate-800/60">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {student.name}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                {student.admissionNumber}
              </span>
              <span>·</span>
              <span>{student.className}</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              ref={cancelButtonRef}
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-rose-600/20 transition hover:bg-rose-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2 dark:bg-rose-600 dark:hover:bg-rose-500 dark:focus-visible:ring-rose-400 dark:focus-visible:ring-offset-slate-900"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Deleting...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete Student</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
