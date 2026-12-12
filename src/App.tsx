import { useCallback, useEffect, useRef, useState } from 'react';
import { AddStudentForm } from './components/AddStudentForm';
import { DeleteStudentModal } from './components/DeleteStudentModal';
import { DirectorySection } from './components/DirectorySection';
import { EditStudentModal } from './components/EditStudentModal';
import { Header } from './components/Header';
import { StatsStrip } from './components/StatsStrip';
import { fetchDirectory } from './lib/api';
import { useTheme } from './lib/useTheme';
import type { SchoolClass, Student } from './types';

export function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('all');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<number | null>(null);
  const [recentlyUpdatedId, setRecentlyUpdatedId] = useState<number | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const { theme, toggleTheme } = useTheme();

  const loadDirectory = useCallback(
    async (search: string, classId: string, signal?: AbortSignal) => {
      setIsLoading(true);
      try {
        const data = await fetchDirectory({ search, classId }, signal);
        setStudents(data.students);
        setClasses(data.classes);
        setTotalCount(data.totalCount);
        setFilteredCount(data.filteredCount);
        setErrorMessage(null);
      } catch (error) {
        if ((error as Error)?.name === 'AbortError') {
          return;
        }
        setErrorMessage(
          error instanceof Error ? error.message : 'Failed to load student directory.'
        );
      } finally {
        if (!signal?.aborted) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void loadDirectory(searchQuery, selectedClassId, controller.signal);
    }, 120);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchQuery, selectedClassId, loadDirectory]);

  function handleResetFilters() {
    setSearchQuery('');
    setSelectedClassId('all');
  }

  function handleJumpToAddForm() {
    const section = document.getElementById('add-student-section');
    section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 250);
  }

  function handleStudentCreated(student: Student) {
    setRecentlyAddedId(student.id);
    setRecentlyUpdatedId(null);
    setStatusMessage(null);
    // Reset active filters if they would hide the newly added student so it immediately appears.
    const wouldBeHiddenByClass =
      selectedClassId !== 'all' && String(student.classId) !== selectedClassId;
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const wouldBeHiddenBySearch =
      normalizedSearch.length > 0 &&
      !student.name.toLowerCase().includes(normalizedSearch) &&
      !student.admissionNumber.toLowerCase().includes(normalizedSearch);

    if (wouldBeHiddenByClass || wouldBeHiddenBySearch) {
      setSearchQuery('');
      setSelectedClassId('all');
    } else {
      void loadDirectory(searchQuery, selectedClassId);
    }
  }

  function handleStudentUpdated(student: Student, message: string) {
    setEditingStudent(null);
    setRecentlyUpdatedId(student.id);
    if (recentlyAddedId === student.id) {
      setRecentlyAddedId(null);
    }
    setStatusMessage(message);
    void loadDirectory(searchQuery, selectedClassId);
  }

  function handleStudentDeleted(student: Student, message: string) {
    setDeletingStudent(null);
    if (recentlyAddedId === student.id) {
      setRecentlyAddedId(null);
    }
    if (recentlyUpdatedId === student.id) {
      setRecentlyUpdatedId(null);
    }
    setStatusMessage(message);
    void loadDirectory(searchQuery, selectedClassId);
  }

  const hasActiveFilters = searchQuery.trim().length > 0 || selectedClassId !== 'all';

  return (
    <div className="min-h-screen bg-slate-50 bg-[radial-gradient(ellipse_80%_45%_at_50%_-15%,rgba(79,70,229,0.09),transparent)] text-slate-900 transition-colors dark:bg-slate-950 dark:bg-[radial-gradient(ellipse_80%_45%_at_50%_-15%,rgba(99,102,241,0.16),transparent)] dark:text-slate-100">
      <Header theme={theme} onToggleTheme={toggleTheme} onJumpToAddForm={handleJumpToAddForm} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <StatsStrip
          totalCount={totalCount}
          filteredCount={filteredCount}
          classes={classes}
          hasActiveFilters={hasActiveFilters}
        />

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <DirectorySection
              students={students}
              classes={classes}
              totalCount={totalCount}
              searchQuery={searchQuery}
              selectedClassId={selectedClassId}
              isLoading={isLoading}
              errorMessage={errorMessage}
              statusMessage={statusMessage}
              recentlyAddedId={recentlyAddedId}
              recentlyUpdatedId={recentlyUpdatedId}
              onSearchChange={setSearchQuery}
              onClassChange={setSelectedClassId}
              onResetFilters={handleResetFilters}
              onEditStudent={setEditingStudent}
              onDeleteStudent={setDeletingStudent}
              onDismissStatus={() => setStatusMessage(null)}
            />
          </div>

          <div className="lg:col-span-4">
            <AddStudentForm
              classes={classes}
              nameInputRef={nameInputRef}
              onStudentCreated={handleStudentCreated}
            />
          </div>
        </div>
      </main>

      <EditStudentModal
        student={editingStudent}
        classes={classes}
        onClose={() => setEditingStudent(null)}
        onStudentUpdated={handleStudentUpdated}
      />

      <DeleteStudentModal
        student={deletingStudent}
        onClose={() => setDeletingStudent(null)}
        onStudentDeleted={handleStudentDeleted}
      />
    </div>
  );
}

export default App;
