import { CheckCircle2, Pencil, RotateCcw, Search, SearchX, Trash2, X } from 'lucide-react';
import type { SchoolClass, Student } from '../types';

interface DirectorySectionProps {
  students: Student[];
  classes: SchoolClass[];
  totalCount: number;
  searchQuery: string;
  selectedClassId: string;
  isLoading: boolean;
  errorMessage: string | null;
  statusMessage: string | null;
  recentlyAddedId: number | null;
  recentlyUpdatedId: number | null;
  onSearchChange: (value: string) => void;
  onClassChange: (value: string) => void;
  onResetFilters: () => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (student: Student) => void;
  onDismissStatus: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function getClassBadgeStyles(classCode: string): { badge: string; avatar: string } {
  if (classCode === '10-A') {
    return {
      badge:
        'border-indigo-200/80 bg-indigo-50 text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300',
      avatar:
        'bg-indigo-100 text-indigo-700 ring-indigo-200/70 dark:bg-indigo-500/20 dark:text-indigo-300 dark:ring-indigo-500/30',
    };
  }
  return {
    badge:
      'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
    avatar:
      'bg-emerald-100 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-500/20 dark:text-emerald-300 dark:ring-emerald-500/30',
  };
}

export function DirectorySection({
  students,
  classes,
  totalCount,
  searchQuery,
  selectedClassId,
  isLoading,
  errorMessage,
  statusMessage,
  recentlyAddedId,
  recentlyUpdatedId,
  onSearchChange,
  onClassChange,
  onResetFilters,
  onEditStudent,
  onDeleteStudent,
  onDismissStatus,
}: DirectorySectionProps) {
  const hasActiveFilters = searchQuery.trim().length > 0 || selectedClassId !== 'all';
  const activeClassName =
    selectedClassId === 'all'
      ? null
      : classes.find((cls) => String(cls.id) === selectedClassId)?.name ?? null;

  return (
    <section
      aria-labelledby="directory-heading"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-colors dark:border-slate-800 dark:bg-slate-900/90"
    >
      {/* Toolbar Header */}
      <div className="border-b border-slate-100 p-4 dark:border-slate-800 sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="directory-heading"
              className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              Student Directory
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Search by name or admission number and combine with class filters.
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-2 inline-flex items-center self-start gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900 sm:mt-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset filters</span>
            </button>
          )}
        </div>

        {/* Search + Class Select */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label
              htmlFor="student-search"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Search student
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              />
              <input
                id="student-search"
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search by name or admission no."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-800 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200 dark:focus-visible:ring-indigo-400"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="class-filter"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
            >
              Filter by class
            </label>
            <select
              id="class-filter"
              value={selectedClassId}
              onChange={(e) => onClassChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 transition focus:border-indigo-500 focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-800 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900"
            >
              <option value="all">All classes ({totalCount})</option>
              {classes.map((cls) => (
                <option key={cls.id} value={String(cls.id)}>
                  {cls.name} ({cls.studentCount})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Class Filter Pills */}
        {classes.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Quick class filter">
            <button
              type="button"
              onClick={() => onClassChange('all')}
              aria-pressed={selectedClassId === 'all'}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900 ${
                selectedClassId === 'all'
                  ? 'bg-slate-900 text-white shadow-xs dark:bg-slate-100 dark:text-slate-900'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              All ({totalCount})
            </button>
            {classes.map((cls) => {
              const isSelected = selectedClassId === String(cls.id);
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => onClassChange(String(cls.id))}
                  aria-pressed={isSelected}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs dark:bg-indigo-500'
                      : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {cls.name} ({cls.studentCount})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Status & Error Banners */}
      {statusMessage && (
        <div
          role="status"
          className="animate-fade-slide-in m-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 sm:mx-6"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>{statusMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissStatus}
            aria-label="Dismiss notification"
            className="rounded-md p-1 text-emerald-700/70 transition hover:bg-emerald-200/50 hover:text-emerald-900 dark:text-emerald-300/70 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-200"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="m-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 sm:mx-6"
        >
          {errorMessage}
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && students.length === 0 ? (
        <div className="divide-y divide-slate-100 p-4 dark:divide-slate-800 sm:p-6" aria-busy="true">
          {[1, 2, 3, 4].map((row) => (
            <div key={row} className="flex items-center justify-between py-3.5">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
                <div className="space-y-2">
                  <div className="h-3.5 w-36 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800/60" />
                </div>
              </div>
              <div className="h-6 w-28 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ))}
        </div>
      ) : students.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            No matching students found
          </h3>
          <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {hasActiveFilters ? (
              <>
                No student records matched
                {searchQuery.trim() ? ` "${searchQuery.trim()}"` : ''}
                {activeClassName ? ` in ${activeClassName}` : ''}. Try adjusting your search or
                clearing filters.
              </>
            ) : (
              'There are no student records in the directory yet. Add a student using the form.'
            )}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Clear search &amp; filters</span>
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop Data Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                  <th scope="col" className="py-3 pl-6 pr-4">
                    Student Name
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Admission Number
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Class
                  </th>
                  <th scope="col" className="py-3 pl-4 pr-6 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((student) => {
                  const styles = getClassBadgeStyles(student.classCode);
                  const isNewlyAdded = student.id === recentlyAddedId;
                  const isRecentlyUpdated = student.id === recentlyUpdatedId;
                  const isHighlighted = isNewlyAdded || isRecentlyUpdated;
                  return (
                    <tr
                      key={student.id}
                      className={`transition-colors hover:bg-slate-50/90 dark:hover:bg-slate-800/50 ${
                        isHighlighted ? 'animate-fade-slide-in bg-indigo-50/35 dark:bg-indigo-500/10' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-6 pr-4">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ring-inset ${styles.avatar}`}
                          >
                            {getInitials(student.name)}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {student.name}
                            </span>
                            {isNewlyAdded && (
                              <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white dark:bg-indigo-500">
                                New
                              </span>
                            )}
                            {!isNewlyAdded && isRecentlyUpdated && (
                              <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white dark:bg-emerald-500">
                                Updated
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {student.admissionNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${styles.badge}`}
                        >
                          {student.className}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 pr-6 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => onEditStudent(student)}
                            aria-label={`Edit ${student.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300 dark:focus-visible:ring-indigo-400 dark:focus-visible:ring-offset-slate-900"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(student)}
                            aria-label={`Delete ${student.name}`}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-500/50 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 dark:focus-visible:ring-rose-400 dark:focus-visible:ring-offset-slate-900"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <ul
            className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden"
            aria-label="Students list"
          >
            {students.map((student) => {
              const styles = getClassBadgeStyles(student.classCode);
              const isNewlyAdded = student.id === recentlyAddedId;
              const isRecentlyUpdated = student.id === recentlyUpdatedId;
              const isHighlighted = isNewlyAdded || isRecentlyUpdated;
              return (
                <li
                  key={student.id}
                  className={`p-4 ${
                    isHighlighted ? 'animate-fade-slide-in bg-indigo-50/40 dark:bg-indigo-500/10' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ring-inset ${styles.avatar}`}
                      >
                        {getInitials(student.name)}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {student.name}
                          </p>
                          {isNewlyAdded && (
                            <span className="rounded-full bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white dark:bg-indigo-500">
                              New
                            </span>
                          )}
                          {!isNewlyAdded && isRecentlyUpdated && (
                            <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white dark:bg-emerald-500">
                              Updated
                            </span>
                          )}
                        </div>
                        <p className="mt-1 inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {student.admissionNumber}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${styles.badge}`}
                    >
                      {student.classCode}
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2 pl-13">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {student.className}
                    </p>
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditStudent(student)}
                        aria-label={`Edit ${student.name}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300 dark:focus-visible:ring-indigo-400"
                      >
                        <Pencil className="h-3 w-3" aria-hidden="true" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteStudent(student)}
                        aria-label={`Delete ${student.name}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-rose-500/50 dark:hover:bg-rose-500/15 dark:hover:text-rose-300 dark:focus-visible:ring-rose-400"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Directory Footer */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/50 px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400 sm:px-6">
            <span>
              Showing <strong className="font-semibold text-slate-700 dark:text-slate-200">{students.length}</strong> of{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">{totalCount}</strong> students
            </span>
            <span className="hidden sm:inline">Sorted by newest enrollment first</span>
          </div>
        </>
      )}
    </section>
  );
}
