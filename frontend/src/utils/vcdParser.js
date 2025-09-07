// Simple VCD parser for web-based waveform viewing
export function parseVCD(vcdContent) {
  const lines = vcdContent.split('\n').map(line => line.trim()).filter(line => line);
  
  const result = {
    signals: {},
    changes: {},
    timescale: '1ns',
    endtime: 0
  };
  
  let currentTime = 0;
  let inDefinitions = true;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (line.startsWith('$timescale')) {
      // Extract timescale: $timescale 1ns $end
      const match = line.match(/\$timescale\s+(\w+)\s+\$end/);
      if (match) {
        result.timescale = match[1];
      }
      continue;
    }
    
    if (line.startsWith('$var')) {
      // Parse variable declaration: $var wire 1 ! clk $end
      const parts = line.split(/\s+/);
      if (parts.length >= 5) {
        const type = parts[1];      // wire, reg, etc.
        const size = parseInt(parts[2]); // bit width
        const id = parts[3];        // identifier (!,", etc.)
        const name = parts.slice(4, -1).join(' '); // signal name
        
        result.signals[id] = {
          name,
          type,
          size,
          id
        };
        result.changes[id] = [];
      }
      continue;
    }
    
    if (line === '$enddefinitions') {
      inDefinitions = false;
      continue;
    }
    
    if (line.startsWith('#')) {
      // Time stamp: #100
      currentTime = parseInt(line.substring(1));
      result.endtime = Math.max(result.endtime, currentTime);
      continue;
    }
    
    if (!inDefinitions && line) {
      // Value change
      if (line.startsWith('b')) {
        // Binary value: b0101 "
        const match = line.match(/^b([01xzXZ]+)\s+(.+)$/);
        if (match) {
          const value = match[1];
          const id = match[2];
          if (result.changes[id]) {
            result.changes[id].push([currentTime, value]);
          }
        }
      } else if (line.length >= 2) {
        // Single bit value: 1! or 0!
        const value = line[0];
        const id = line.substring(1);
        if (result.changes[id] && (value === '0' || value === '1' || value === 'x' || value === 'z')) {
          result.changes[id].push([currentTime, value]);
        }
      }
    }
  }
  
  return result;
}
