import { parse } from 'vcd-parser';

const sampleVCD = `$timescale 1ns $end
$var wire 1 ! clk $end
$var wire 4 " count[3:0] $end
$enddefinitions $end
#0
0!
b0000 "
#10
1!
#20
0!
b0001 "
$end`;

try {
  const parsed = parse(sampleVCD);
  console.log('Parsed VCD structure:', JSON.stringify(parsed, null, 2));
} catch (e) {
  console.error('Parse error:', e);
}
