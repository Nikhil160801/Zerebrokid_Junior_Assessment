import { openDatabase, seedDatabase } from './db.js';

const db = openDatabase();
const result = seedDatabase(db, { force: true });
console.log(
  `Database seeded successfully (${result.classCount} classes, ${result.studentCount} students).`
);
db.close();
