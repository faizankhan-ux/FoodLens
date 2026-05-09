const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

code = code.replace(/} from 'lucide-react';/, "} from 'lucide-react';\nimport { Sparkles } from 'lucide-react';");

fs.writeFileSync('src/components/Dashboard.tsx', code);
console.log('Fixed Sparkles');
