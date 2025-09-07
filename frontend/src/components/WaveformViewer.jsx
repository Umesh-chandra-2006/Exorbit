import React from 'react';

export default function WaveformViewer({ jobId, hasWaveform }) {
  const downloadVCD = () => {
    if (!jobId || !hasWaveform) return;
    
    const url = `/api/waveforms/${jobId}/download`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `waveform_${jobId}.vcd`;
    a.click();
  };

  if (!hasWaveform) {
    return (
      <div className="waveform-viewer">
        <h3>Waveform</h3>
        <p className="no-waveform">
          No waveform data generated. Add <code>$dumpfile()</code> and <code>$dumpvars()</code> to your testbench.
        </p>
      </div>
    );
  }

  return (
    <div className="waveform-viewer">
      <h3>Waveform</h3>
      <div className="waveform-controls">
        <button onClick={downloadVCD} className="download-btn">
          📊 Download VCD File
        </button>
        <p className="waveform-info">
          Open the VCD file with GTKWave or other waveform viewers.
        </p>
      </div>
      
      {/* Placeholder for future web-based waveform viewer */}
      <div className="waveform-display">
        <div className="coming-soon">
          🚧 Web-based waveform viewer coming soon!<br/>
          For now, download the VCD file to view waveforms.
        </div>
      </div>
    </div>
  );
}
