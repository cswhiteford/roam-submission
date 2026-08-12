import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// Point the app at a throwaway SQLite file before any module imports db/index.ts.
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'travel-test-'));
process.env.DATA_DIR = tmpDir;
process.env.JWT_SECRET = 'test-secret';
