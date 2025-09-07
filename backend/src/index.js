import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import simulationsRouter from './routes/simulations.js';
import waveformsRouter from './routes/waveforms.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '200kb' }));

// ensure workdir exists
const WORK_DIR = process.env.WORK_DIR || '/tmp/lkb';
fs.mkdirSync(WORK_DIR, { recursive: true });

app.get('/healthz', (_req, res) => res.json({ ok: true }));
app.use('/api/simulations', simulationsRouter);
app.use('/api/waveforms', waveformsRouter);

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`[lkb] API listening on :${port}`));
