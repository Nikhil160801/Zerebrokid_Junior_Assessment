import { BookOpen, Filter, Users } from 'lucide-react';
import type { SchoolClass } from '../types';

interface StatsStripProps {
  totalCount: number;
  filteredCount: number;
  classes: SchoolClass[];
  hasActiveFilters: boolean;
}

export function StatsStrip({
  totalCount,
  filteredCount,
  classes,
  hasActiveFilters,
}: StatsStripProps) {
  return (
    <section aria-label="Directory summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-slate-300/80 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Students
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <Users className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50 sm:text-3xl">
            {totalCount}
          </p>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            enrolled records
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-slate-300/80 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Classes
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50 sm:text-3xl">
            {classes.length}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {classes.map((cls) => (
              <span
                key={cls.id}
                className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300"
              >
                {cls.code}: {cls.studentCount}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-slate-300/80 dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-slate-700 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Matching View
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
            <Filter className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <p className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50 sm:text-3xl">
            {filteredCount}
          </p>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {hasActiveFilters ? `of ${totalCount} filtered` : 'showing all'}
          </span>
        </div>
      </div>
    </section>
  );
}
