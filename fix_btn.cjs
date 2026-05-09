const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

code = code.replace(/<Button \n                        type="button"\n                        variant="outline"/g, '<Button \n                        variant="outline"');

code = code.replace(/<Button \n                        type="submit"\n                        disabled={isSubmitting}/g, '<button \n                        type="submit"\n                        disabled={isSubmitting}');

code = code.replace(/{isSubmitting \? 'Creating\.\.\.' : 'Publish Listing'}\n                      <\/Button>/g, "{isSubmitting ? 'Creating...' : 'Publish Listing'}\n                      </button>");

fs.writeFileSync('src/components/Dashboard.tsx', code);
console.log('Fixed buttons');
