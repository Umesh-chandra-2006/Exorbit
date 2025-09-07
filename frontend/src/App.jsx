import React, { useState } from 'react';
import { runSimulation } from './api';
import VCDWaveformViewer from './components/VCDWaveformViewer';

const SAMPLE_DESIGN = `// design.v
module counter(
  input clk, input rst,
  output reg [3:0] q
);
  always @(posedge clk or posedge rst) begin
    if (rst) q <= 0; else q <= q + 1;
  end
endmodule`;

const SAMPLE_TB = `// tb.v
` +
`module tb;\n` +
`  reg clk=0, rst=1;\n  wire [3:0] q;\n\n` +
`  counter uut(.clk(clk), .rst(rst), .q(q));\n\n` +
`  always #5 clk = ~clk; // 100MHz/10ns period (sim time units)\n\n` +
`  initial begin\n` +
`    // VCD dump for waveform viewing\n` +
`    $dumpfile("waveform.vcd");\n` +
`    $dumpvars(0, tb);\n` +
`    \n` +
`    $display(">> start");\n` +
`    #12 rst = 0;\n` +
`    repeat (10) begin\n` +
`      #10 $display("t=%0t q=%0d", $time, q);\n` +
`    end\n` +
`    $display("<< done");\n` +
`    $finish;\n` +
`  end\nendmodule`;

export default function App() {
  const [design, setDesign] = useState(SAMPLE_DESIGN);
  const [tb, setTb] = useState(SAMPLE_TB);
  const [log, setLog] = useState('');
  const [status, setStatus] = useState('idle');
  const [jobId, setJobId] = useState('');
  const [hasWaveform, setHasWaveform] = useState(false);

  const onRun = async () => {
    setStatus('running');
    setLog('');
    setJobId('');
    setHasWaveform(false);
    try {
      const res = await runSimulation({ design, testbench: tb });
      setStatus(res.status);
      setJobId(res.jobId);
      setHasWaveform(res.hasWaveform || false);
      // Use combinedLog or stdout for the output, not the entire JSON
      setLog(res.combinedLog || res.stdout || res.stderr || 'No output');
    } catch (e) {
      setStatus('error');
      setLog(String(e.message || e));
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Laude ke Bal — Verilog Playground</h1>
        <button onClick={onRun} disabled={status==='running'}>
          {status==='running' ? 'Running…' : 'Run'}
        </button>
        <span className={`status ${status}`}>{status}</span>
      </header>

      <div className="grid">
        <section>
          <h2>design.v</h2>
          <textarea value={design} onChange={e=>setDesign(e.target.value)} spellCheck={false} />
        </section>
        <section>
          <h2>tb.v</h2>
          <textarea value={tb} onChange={e=>setTb(e.target.value)} spellCheck={false} />
        </section>
      </div>

      <section>
        <h2>Output</h2>
        <pre className="log">{log}</pre>
      </section>

      <VCDWaveformViewer jobId={jobId} hasWaveform={hasWaveform} />
      <footer>
        <small>MVP: Web-based VCD waveform viewer with interactive signal selection.</small>
      </footer>
    </div>
  );
}
