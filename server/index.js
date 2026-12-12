import { openDatabase } from './db.js';
import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3000;
const db = openDatabase();
const app = createApp(db);

app.listen(PORT, () => {
  console.log(`School ERP server listening on http://localhost:${PORT}`);
});
