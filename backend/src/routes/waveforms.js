import { Router } from 'express';
import path from 'path';
import fs from 'fs/promises';

const router = Router();

// Serve VCD file for download
router.get('/:jobId/download', async (req, res) => {
  try {
    const { jobId } = req.params;
    const workDir = process.env.WORK_DIR || (process.platform === 'win32' ? 'C:\\temp\\lkb' : '/tmp/lkb');
    const vcdPath = path.join(workDir, jobId, 'waveform.vcd');
    
    // Check if file exists
    await fs.access(vcdPath);
    
    // Set headers for file download
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="waveform_${jobId}.vcd"`);
    
    // Stream the file
    const fileStream = await fs.readFile(vcdPath);
    res.send(fileStream);
  } catch (err) {
    console.error('[waveform] download error', err);
    res.status(404).json({ error: 'Waveform file not found' });
  }
});

// Get VCD file content as text (for parsing)
router.get('/:jobId/content', async (req, res) => {
  try {
    const { jobId } = req.params;
    const workDir = process.env.WORK_DIR || (process.platform === 'win32' ? 'C:\\temp\\lkb' : '/tmp/lkb');
    const vcdPath = path.join(workDir, jobId, 'waveform.vcd');
    
    const vcdContent = await fs.readFile(vcdPath, 'utf8');
    res.json({ content: vcdContent });
  } catch (err) {
    console.error('[waveform] content error', err);
    res.status(404).json({ error: 'Waveform file not found' });
  }
});

export default router;
