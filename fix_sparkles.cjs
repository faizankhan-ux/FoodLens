const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

if (!code.includes('Sparkles,')) {
    code = code.replace(/import \{ ([^}]+) \} from 'lucide-react';/, "import { $1, Sparkles } from 'lucide-react';");
}

code = code.replace(/<Button\s+type="button"/g, '<Button');
code = code.replace(/<Button\s*type="button"/g, '<Button');
code = code.replace(/<Button\s+type="submit"/g, '<button type="submit"');
code = code.replace(/<Button\n\s*type="submit"/g, '<button\n                        type="submit"');
code = code.replace(/{isSubmitting \? 'Creating\.\.\.' : 'Publish Listing'}\n\s*<\/Button>/g, "{isSubmitting ? 'Creating...' : 'Publish Listing'}\n                      </button>");

fs.writeFileSync('src/components/Dashboard.tsx', code);
console.log('Fixed Sparkles and generic buttons');
