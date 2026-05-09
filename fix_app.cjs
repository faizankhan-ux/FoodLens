const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/} from 'lucide-react';/, "} from 'lucide-react';\nimport { Scale, QrCode } from 'lucide-react';");

fs.writeFileSync('src/App.tsx', code);
console.log('Fixed Scale and QrCode in App.tsx');
