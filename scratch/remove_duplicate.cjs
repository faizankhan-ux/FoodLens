const fs = require('fs');
const filePath = 'c:\\Users\\lenovo\\Documents\\HACKATHON\\team-30\\src\\components\\Dashboard.tsx';
let lines = fs.readFileSync(filePath, 'utf8').split('\n');

// Remove lines 1305 to 1311 (1-indexed)
// Index is 1304 to 1310
lines.splice(1304, 7);

fs.writeFileSync(filePath, lines.join('\n'));
console.log("Success");
