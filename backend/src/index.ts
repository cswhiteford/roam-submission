import 'dotenv/config';
import { createApp } from './app.js';
import { initSchema } from './db/index.js';

initSchema();

const app = createApp();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;

app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
