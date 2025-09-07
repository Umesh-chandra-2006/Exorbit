import React, { useState, useEffect, useRef, useCallback } from 'react';

const VCDWaveformViewer = ({ jobId, hasWaveform }) => {
  const waveformRef = useRef(null);
  const [vcdContent, setVcdContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load VCD file content for EPWave
  const loadVCDFile = useCallback(async () => {
    if (!jobId || !hasWaveform) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/waveforms/${jobId}/content`);
      if (!response.ok) {
        throw new Error('Failed to load VCD file');
      }
      
      const { content } = await response.json();
      setVcdContent(content);
      
      console.log('VCD content loaded for EPWave');
    } catch (err) {
      console.error('VCD loading error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [jobId, hasWaveform]);

  // Initialize EPWave when VCD content is loaded
  useEffect(() => {
    if (vcdContent && waveformRef.current) {
      console.log('Initializing EPWave with VCD content');
      
      // Clear previous content
      waveformRef.current.innerHTML = '';
      
      try {
        // TODO: Initialize EPWave here
        // For now, show that we have VCD content ready
        waveformRef.current.innerHTML = `
          <div style="padding: 20px; border: 2px dashed #ccc; text-align: center;">
            <h4>🌊 EPWave Integration Ready</h4>
            <p>VCD content loaded successfully (${vcdContent.length} characters)</p>
            <p style="color: #666; font-size: 12px;">EPWave initialization will be implemented next</p>
          </div>
        `;
        
        console.log('EPWave placeholder rendered');
      } catch (err) {
        console.error('EPWave rendering error:', err);
        setError('Failed to render waveform: ' + err.message);
        
        waveformRef.current.innerHTML = `
          <div style="color: #d32f2f; padding: 20px; border: 1px solid #f44336; background: #ffebee;">
            <strong>Error:</strong> ${err.message}
          </div>
        `;
      }
    }
  }, [vcdContent]);

  // Load VCD when component mounts or jobId changes
  useEffect(() => {
    loadVCDFile();
  }, [loadVCDFile]);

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
      <h3>Waveform Viewer</h3>
      
      <div className="waveform-controls">
        <button onClick={downloadVCD} className="download-btn">
          📊 Download VCD
        </button>
        <button onClick={loadVCDFile} disabled={loading} className="refresh-btn">
          {loading ? '🔄 Loading...' : '🔄 Refresh'}
        </button>
        {vcdContent && (
          <span className="waveform-info">
            VCD loaded ({Math.round(vcdContent.length / 1024)}KB)
          </span>
        )}
      </div>

      {error && (
        <div className="error-message">
          ❌ Error loading waveform: {error}
        </div>
      )}

      <div className="waveform-display">
        <div
          ref={waveformRef}
          className="epwave-container"
          style={{ minHeight: '300px', border: '1px solid #ddd', borderRadius: '4px' }}
        />
      </div>
    </div>
  );
};

export default VCDWaveformViewer;
