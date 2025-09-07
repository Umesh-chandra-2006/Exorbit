import { exec } from 'child_process';
import { promisify } from 'util';
import { nanoid } from 'nanoid';
import fs from 'fs/promises';
import path from 'path';
import { ensureDir, tailFile } from '../utils/fsx.js';

const pexec = promisify(exec);

export async function runIcarus({ design, testbench }) {
  const jobId = nanoid(10);
  const workDir = process.env.WORK_DIR || (process.platform === 'win32' ? 'C:\\temp\\lkb' : '/tmp/lkb');
  const base = path.join(workDir, jobId);
  await ensureDir(base);

  const designPath = path.join(base, 'design.v');
  const tbPath = path.join(base, 'tb.v');
  const compileLog = path.join(base, 'compile.log');
  const runLog = path.join(base, 'run.log');

  await fs.writeFile(designPath, design, 'utf8');
  await fs.writeFile(tbPath, testbench, 'utf8');

  const timeoutSec = Number(process.env.RUN_TIMEOUT_SEC || 8);

  // Paths to tools
  const iverilogPath = process.env.IVERILOG_PATH || 'iverilog';
  const vvpPath = process.env.VVP_PATH || 'vvp';

  // --- Compile ---
  try {
    const compileCmd = `"${iverilogPath}" -g2012 -o "${path.join(base, 'sim.out')}" "${tbPath}" "${designPath}"`;
    const { stdout, stderr } = await pexec(compileCmd, { cwd: base });
    
    // Check if compilation produced any errors (even if exit code was 0)
    if (stderr && stderr.trim()) {
      // Filter out verbose copyright/version info, keep only error messages
      const errorLines = stderr.split('\n').filter(line => 
        line.includes('error:') || 
        line.includes('warning:') || 
        line.includes('Error:') ||
        line.includes('Warning:') ||
        line.includes('error(s) during') ||
        line.includes('I give up')
      );
      const cleanErrors = errorLines.length > 0 ? errorLines.join('\n') : stderr;
      
      return { 
        jobId, 
        status: 'compile_error', 
        stdout: stdout || '', 
        stderr: stderr, 
        combinedLog: `Compilation Error:\n${cleanErrors}` 
      };
    }
  } catch (e) {
    // Compilation failed with non-zero exit code
    const errorOutput = e.stderr || e.stdout || e.message || 'Unknown compilation error';
    // Same filtering for caught errors
    const errorLines = errorOutput.split('\n').filter(line => 
      line.includes('error:') || 
      line.includes('warning:') || 
      line.includes('Error:') ||
      line.includes('Warning:') ||
      line.includes('error(s) during') ||
      line.includes('I give up')
    );
    const cleanErrors = errorLines.length > 0 ? errorLines.join('\n') : errorOutput;
    
    return { 
      jobId, 
      status: 'compile_error', 
      stdout: e.stdout || '', 
      stderr: e.stderr || '', 
      combinedLog: `Compilation Error:\n${cleanErrors}` 
    };
  }

  // --- Run ---
  try {
    const vcdPath = path.join(base, 'waveform.vcd');
    
    // Add VCD dump arguments to vvp
    const { stdout, stderr } = await pexec(`"${vvpPath}" sim.out`, {
      cwd: base,
      timeout: timeoutSec * 1000,
    });

    // Write captured output to run.log for inspection
    await fs.writeFile(runLog, stdout + '\n' + stderr, 'utf8');

    // Check if VCD file was generated
    const vcdExists = await fs.access(vcdPath).then(() => true).catch(() => false);

    return {
      jobId,
      status: 'succeeded',
      stdout: stdout || '',
      stderr: stderr || '',
      combinedLog: (stdout || '') + (stderr && stderr.trim() ? `\n---stderr---\n${stderr}` : ''),
      hasWaveform: vcdExists,
      vcdPath: vcdExists ? vcdPath : null,
    };
  } catch (e) {
    // Runtime error or timeout
    const errorOutput = e.stderr || e.stdout || e.message || 'Runtime error or timeout';
    return {
      jobId,
      status: 'runtime_error_or_timeout',
      stdout: e.stdout || '',
      stderr: e.stderr || '',
      combinedLog: errorOutput,
      hasWaveform: false,
      vcdPath: null,
    };
  }
}
