const fs = require('fs');
const c = fs.readFileSync('c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx', 'utf-8');
const marker = 'type="submit"';
let pos = 0;
const positions = [];
while ((pos = c.indexOf(marker, pos)) !== -1) {
  positions.push(pos);
  pos++;
}
console.log('type="submit" occurrences:', positions.length, positions);
positions.forEach(p => {
  const ctx = c.substring(p - 80, p + 120);
  console.log('--- at', p, '---');
  console.log(JSON.stringify(ctx));
});
