import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB_PATH = path.resolve(__dirname, '..', 'data', 'school_erp.sqlite');

export const SEED_CLASSES = [
  { name: 'Grade 10 - Section A', code: '10-A' },
  { name: 'Grade 10 - Section B', code: '10-B' },
];

export const SEED_STUDENTS = [
  { fullName: 'Aarav Sharma', admissionNumber: 'ADM-1001', classCode: '10-A' },
  { fullName: 'Maya Lin', admissionNumber: 'ADM-1002', classCode: '10-A' },
  { fullName: "Liam O'Connor", admissionNumber: 'ADM-1003', classCode: '10-A' },
  { fullName: 'Sofia Alvarez', admissionNumber: 'ADM-1004', classCode: '10-A' },
  { fullName: 'Noah Patel', admissionNumber: 'ADM-1005', classCode: '10-B' },
  { fullName: 'Zara Khan', admissionNumber: 'ADM-1006', classCode: '10-B' },
  { fullName: 'Ethan Brooks', admissionNumber: 'ADM-1007', classCode: '10-B' },
  { fullName: 'Chloe Martin', admissionNumber: 'ADM-1008', classCode: '10-B' },
];

/**
 * Opens a SQLite database connection, ensures schema exists, and seeds initial
 * fictional data when the database has no classes yet.
 */
export function openDatabase(dbPath = process.env.DB_PATH || DEFAULT_DB_PATH) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  initializeSchema(db);
  seedDatabase(db);
  return db;
}

/**
 * Creates the relational tables for classes and students if they do not exist.
 */
export function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      code TEXT NOT NULL UNIQUE,
      academic_year TEXT NOT NULL DEFAULT '2026-2027'
    );

    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      admission_number TEXT NOT NULL UNIQUE COLLATE NOCASE,
      class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE RESTRICT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_students_class_id ON students(class_id);
    CREATE INDEX IF NOT EXISTS idx_students_full_name ON students(full_name);
  `);
}

/**
 * Seeds two classes and eight fictional students.
 * By default it only runs when the classes table is empty so existing records stay intact.
 */
export function seedDatabase(db, { force = false } = {}) {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM classes').get();
  if (existing.count > 0 && !force) {
    return { seeded: false };
  }

  db.exec('BEGIN');
  try {
    if (force) {
      db.exec('DELETE FROM students; DELETE FROM classes;');
    }

    const insertClass = db.prepare('INSERT INTO classes (name, code) VALUES (?, ?)');
    const classIdByCode = new Map();

    for (const cls of SEED_CLASSES) {
      const result = insertClass.run(cls.name, cls.code);
      classIdByCode.set(cls.code, Number(result.lastInsertRowid));
    }

    const insertStudent = db.prepare(
      'INSERT INTO students (full_name, admission_number, class_id) VALUES (?, ?, ?)'
    );

    for (const student of SEED_STUDENTS) {
      const classId = classIdByCode.get(student.classCode);
      insertStudent.run(student.fullName, student.admissionNumber, classId);
    }

    db.exec('COMMIT');
    return { seeded: true, classCount: SEED_CLASSES.length, studentCount: SEED_STUDENTS.length };
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
