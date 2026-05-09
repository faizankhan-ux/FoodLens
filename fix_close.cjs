const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

code = code.replace(/{isSubmitting \? 'Creating\.\.\.' : 'Publish Listing'}\n\s*<\/Button>/g, "{isSubmitting ? 'Creating...' : 'Publish Listing'}\n                      </button>");

fs.writeFileSync('src/components/Dashboard.tsx', code);
console.log('Fixed button closing tag');
