import { Router } from 'express';
import { runIcarus } from '../services/runIcarus.js';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { design, testbench } = req.body || {};
    if (typeof design !== 'string' || typeof testbench !== 'string') {
      return res.status(400).json({ error: 'design and testbench must be strings' });
    }

    const kb = (design.length + testbench.length) / 1024;
    const maxKB = Number(process.env.MAX_SOURCE_KB || 100);
    if (kb > maxKB) {
      return res.status(413).json({ error: `Source too large (> ${maxKB}KB)` });
    }

    // Call runIcarus and capture all logs
    const result = await runIcarus({ design, testbench });

    return res.json({
      jobId: result.jobId,
      status: result.status,
      stdout: result.stdout || '(no stdout)',
      stderr: result.stderr || '(no stderr)',
      combinedLog: result.combinedLog || '(empty)',
      hasWaveform: result.hasWaveform || false,
      vcdPath: result.vcdPath || null,
    });
  } catch (err) {
    console.error('[run] error', err);
    return res.status(500).json({
      error: 'Simulation failed',
      detail: String(err.message || err),
      stack: err.stack,
    });
  }
});

export default router;
