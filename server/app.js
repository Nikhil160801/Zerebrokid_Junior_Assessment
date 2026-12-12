import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { validateStudentInput, validateStudentUpdateInput } from './validation.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

function getStudentById(db, studentId) {
  return db
    .prepare(
      `
      SELECT
        s.id,
        s.full_name AS name,
        s.admission_number AS admissionNumber,
        s.class_id AS classId,
        c.name AS className,
        c.code AS classCode,
        s.created_at AS createdAt
      FROM students s
      INNER JOIN classes c ON c.id = s.class_id
      WHERE s.id = ?
    `
    )
    .get(studentId);
}

function findStudentForMutation(req, res, db) {
  const studentId = Number(req.params.id);
  if (!Number.isInteger(studentId) || studentId <= 0) {
    res.status(400).json({
      message: 'Invalid student ID.',
      errors: { general: 'Student ID must be a positive integer.' },
    });
    return null;
  }

  const existing = getStudentById(db, studentId);
  if (!existing) {
    res.status(404).json({
      message: 'Student record not found.',
      errors: { general: 'Student record not found.' },
    });
    return null;
  }

  return existing;
}

function getClassesWithCounts(db) {
  return db
    .prepare(
      `
      SELECT
        c.id,
        c.name,
        c.code,
        c.academic_year AS academicYear,
        COUNT(s.id) AS studentCount
      FROM classes c
      LEFT JOIN students s ON s.class_id = c.id
      GROUP BY c.id
      ORDER BY c.id ASC
    `
    )
    .all();
}

/**
 * Builds the Express application wired to the given SQLite database instance.
 * Keeping app construction separate from server.listen makes automated testing fast and isolated.
 */
export function createApp(db) {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/classes', (_req, res) => {
    res.json({ classes: getClassesWithCounts(db) });
  });

  app.get('/api/students', (req, res) => {
    const rawSearch = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const rawClassId = typeof req.query.classId === 'string' ? req.query.classId.trim() : '';

    const conditions = [];
    const params = [];

    if (rawSearch) {
      const escaped = `%${escapeLikePattern(rawSearch)}%`;
      conditions.push(
        "(s.full_name LIKE ? ESCAPE '\\' OR s.admission_number LIKE ? ESCAPE '\\')"
      );
      params.push(escaped, escaped);
    }

    if (rawClassId && rawClassId !== 'all') {
      const parsedClassId = Number(rawClassId);
      if (!Number.isInteger(parsedClassId) || parsedClassId <= 0) {
        return res.status(400).json({
          message: 'Invalid class filter.',
          errors: { classId: 'Class filter must be a valid class ID.' },
        });
      }
      conditions.push('s.class_id = ?');
      params.push(parsedClassId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const students = db
      .prepare(
        `
        SELECT
          s.id,
          s.full_name AS name,
          s.admission_number AS admissionNumber,
          s.class_id AS classId,
          c.name AS className,
          c.code AS classCode,
          s.created_at AS createdAt
        FROM students s
        INNER JOIN classes c ON c.id = s.class_id
        ${whereClause}
        ORDER BY s.id DESC
      `
      )
      .all(...params);

    const { totalStudents } = db.prepare('SELECT COUNT(*) AS totalStudents FROM students').get();

    res.json({
      students,
      totalCount: totalStudents,
      filteredCount: students.length,
      classes: getClassesWithCounts(db),
    });
  });

  app.post('/api/students', (req, res) => {
    const validation = validateStudentInput(req.body, db);
    if (!validation.valid) {
      return res.status(validation.statusCode).json({
        message: 'Please correct the highlighted fields.',
        errors: validation.errors,
      });
    }

    const { name, admissionNumber, classId } = validation.sanitized;

    try {
      const result = db
        .prepare('INSERT INTO students (full_name, admission_number, class_id) VALUES (?, ?, ?)')
        .run(name, admissionNumber, classId);

      const created = getStudentById(db, Number(result.lastInsertRowid));

      return res.status(201).json({
        message: `${created.name} has been added to ${created.className}.`,
        student: created,
      });
    } catch (error) {
      if (String(error?.message || '').includes('UNIQUE')) {
        return res.status(409).json({
          message: 'Please correct the highlighted fields.',
          errors: {
            admissionNumber: `Admission number "${admissionNumber}" already exists.`,
          },
        });
      }
      throw error;
    }
  });

  app.patch('/api/students/:id', (req, res) => {
    const existing = findStudentForMutation(req, res, db);
    if (!existing) {
      return;
    }

    const validation = validateStudentUpdateInput(
      req.body,
      { admission_number: existing.admissionNumber },
      db
    );
    if (!validation.valid) {
      return res.status(validation.statusCode).json({
        message: validation.errors.admissionNumber || 'Please correct the highlighted fields.',
        errors: validation.errors,
      });
    }

    const { name, classId } = validation.sanitized;

    db.prepare('UPDATE students SET full_name = ?, class_id = ? WHERE id = ?').run(
      name,
      classId,
      existing.id
    );

    const updated = getStudentById(db, existing.id);

    return res.json({
      message: `${updated.name} has been updated (${updated.className}).`,
      student: updated,
    });
  });

  app.delete('/api/students/:id', (req, res) => {
    const existing = findStudentForMutation(req, res, db);
    if (!existing) {
      return;
    }

    db.prepare('DELETE FROM students WHERE id = ?').run(existing.id);

    return res.json({
      message: `${existing.name} (${existing.admissionNumber}) has been removed from the directory.`,
      student: existing,
    });
  });

  if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    app.use(express.static(DIST_DIR));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        return next();
      }
      return res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  return app;
}
