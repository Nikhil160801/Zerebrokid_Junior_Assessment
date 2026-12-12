import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { openDatabase } from '../server/db.js';
import { createApp } from '../server/app.js';

let db;
let server;
let baseUrl;

before(async () => {
  db = openDatabase(':memory:');
  const app = createApp(db);
  server = http.createServer(app);

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
  db.close();
});

async function requestJson(pathname, options = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('Student Directory API & Validation', () => {
  it('seeds two classes and at least six students with required fields', async () => {
    const { status, body } = await requestJson('/api/students');

    assert.equal(status, 200);
    assert.equal(body.classes.length, 2);
    assert.ok(body.totalCount >= 6, `Expected at least 6 seeded students, got ${body.totalCount}`);

    for (const student of body.students) {
      assert.ok(student.name);
      assert.ok(student.admissionNumber);
      assert.ok(student.className);
    }
  });

  it('searches by student name or admission number and combines with class filter', async () => {
    const { body: allData } = await requestJson('/api/students');
    const classA = allData.classes.find((c) => c.code === '10-A');
    const classB = allData.classes.find((c) => c.code === '10-B');
    assert.ok(classA && classB);

    // Search by partial student name
    const byName = await requestJson('/api/students?search=aarav');
    assert.equal(byName.status, 200);
    assert.equal(byName.body.students.length, 1);
    assert.equal(byName.body.students[0].admissionNumber, 'ADM-1001');

    // Search by admission number (case-insensitive)
    const byAdmission = await requestJson('/api/students?search=adm-1006');
    assert.equal(byAdmission.status, 200);
    assert.equal(byAdmission.body.students.length, 1);
    assert.equal(byAdmission.body.students[0].name, 'Zara Khan');

    // Filter by class only
    const byClassB = await requestJson(`/api/students?classId=${classB.id}`);
    assert.equal(byClassB.status, 200);
    assert.equal(byClassB.body.students.length, 4);
    assert.ok(byClassB.body.students.every((s) => s.classId === classB.id));

    // Combine search + class filter: Aarav is in 10-A, so filtering by 10-B returns empty
    const combinedMismatch = await requestJson(`/api/students?search=Aarav&classId=${classB.id}`);
    assert.equal(combinedMismatch.status, 200);
    assert.equal(combinedMismatch.body.students.length, 0);

    // Combine search + matching class returns the expected record
    const combinedMatch = await requestJson(`/api/students?search=Aarav&classId=${classA.id}`);
    assert.equal(combinedMatch.status, 200);
    assert.equal(combinedMatch.body.students.length, 1);
    assert.equal(combinedMatch.body.students[0].name, 'Aarav Sharma');
  });

  it('rejects missing required fields with helpful field-level errors', async () => {
    const { status, body } = await requestJson('/api/students', {
      method: 'POST',
      body: JSON.stringify({ name: '   ', admissionNumber: '', classId: '' }),
    });

    assert.equal(status, 400);
    assert.ok(body.errors.name);
    assert.ok(body.errors.admissionNumber);
    assert.ok(body.errors.classId);
  });

  it('rejects duplicate admission numbers regardless of casing or whitespace', async () => {
    const { body: allData } = await requestJson('/api/students');
    const classA = allData.classes[0];

    const { status, body } = await requestJson('/api/students', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Duplicate Test Student',
        admissionNumber: '  adm-1001 ',
        classId: classA.id,
      }),
    });

    assert.equal(status, 409);
    assert.match(body.errors.admissionNumber, /already assigned/i);
  });

  it('creates a valid student and persists it in subsequent directory queries', async () => {
    const { body: initialData } = await requestJson('/api/students');
    const classB = initialData.classes.find((c) => c.code === '10-B');

    const { status, body } = await requestJson('/api/students', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Elena Vance',
        admissionNumber: 'adm-1009',
        classId: classB.id,
      }),
    });

    assert.equal(status, 201);
    assert.equal(body.student.name, 'Elena Vance');
    assert.equal(body.student.admissionNumber, 'ADM-1009');
    assert.equal(body.student.classId, classB.id);

    const { body: afterCreate } = await requestJson('/api/students?search=ADM-1009');
    assert.equal(afterCreate.students.length, 1);
    assert.equal(afterCreate.students[0].name, 'Elena Vance');
    assert.equal(afterCreate.totalCount, initialData.totalCount + 1);
  });

  it('updates a student name and class while preserving admission number', async () => {
    const { body: initialData } = await requestJson('/api/students');
    const target = initialData.students.find((s) => s.admissionNumber === 'ADM-1001');
    const classB = initialData.classes.find((c) => c.code === '10-B');
    assert.ok(target && classB);

    const { status, body } = await requestJson(`/api/students/${target.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: '  Aarav   Verma  ',
        classId: classB.id,
      }),
    });

    assert.equal(status, 200);
    assert.equal(body.student.name, 'Aarav Verma');
    assert.equal(body.student.classId, classB.id);
    assert.equal(body.student.classCode, '10-B');
    assert.equal(body.student.admissionNumber, 'ADM-1001');

    const { body: afterUpdate } = await requestJson('/api/students?search=ADM-1001');
    assert.equal(afterUpdate.students.length, 1);
    assert.equal(afterUpdate.students[0].name, 'Aarav Verma');
    assert.equal(afterUpdate.students[0].classId, classB.id);
  });

  it('rejects editing admission number and invalid update fields', async () => {
    const { body: initialData } = await requestJson('/api/students');
    const target = initialData.students[0];

    const attemptAdmissionEdit = await requestJson(`/api/students/${target.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: target.name,
        admissionNumber: 'ADM-9999',
        classId: target.classId,
      }),
    });

    assert.equal(attemptAdmissionEdit.status, 400);
    assert.match(attemptAdmissionEdit.body.errors.admissionNumber, /cannot be edited/i);

    const invalidFields = await requestJson(`/api/students/${target.id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        name: 'A',
        classId: 99999,
      }),
    });

    assert.equal(invalidFields.status, 400);
    assert.ok(invalidFields.body.errors.name);
    assert.ok(invalidFields.body.errors.classId);

    const notFound = await requestJson('/api/students/999999', {
      method: 'PATCH',
      body: JSON.stringify({
        name: 'Valid Name',
        classId: target.classId,
      }),
    });

    assert.equal(notFound.status, 404);
  });

  it('deletes an existing student and updates directory totals', async () => {
    const { body: beforeDelete } = await requestJson('/api/students');
    const target = beforeDelete.students.find((s) => s.admissionNumber === 'ADM-1009');
    assert.ok(target);

    const { status, body } = await requestJson(`/api/students/${target.id}`, {
      method: 'DELETE',
    });

    assert.equal(status, 200);
    assert.equal(body.student.id, target.id);
    assert.match(body.message, /removed/i);

    const { body: afterDelete } = await requestJson('/api/students?search=ADM-1009');
    assert.equal(afterDelete.students.length, 0);
    assert.equal(afterDelete.totalCount, beforeDelete.totalCount - 1);
  });

  it('returns 400 or 404 when deleting an invalid or missing student ID', async () => {
    const invalidId = await requestJson('/api/students/abc', { method: 'DELETE' });
    assert.equal(invalidId.status, 400);

    const missing = await requestJson('/api/students/999999', { method: 'DELETE' });
    assert.equal(missing.status, 404);
  });
});
