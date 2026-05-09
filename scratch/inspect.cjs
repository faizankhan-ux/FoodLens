const fs = require('fs');
const c = fs.readFileSync('c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx', 'utf-8');
const h3 = c.indexOf('New Food Listing');
const h3Alt = c.indexOf('New Food');
console.log('New Food Listing:', h3, 'New Food:', h3Alt);
if (h3Alt > 0) console.log(JSON.stringify(c.substring(h3Alt - 30, h3Alt + 80)));

const clEnd = c.indexOf('Food listing created successfully');
console.log('addNotification at:', clEnd);
if (clEnd > 0) console.log(JSON.stringify(c.substring(clEnd - 10, clEnd + 100)));

// Close button in listing modal (look for the second occurrence after the modal open)
const allCloseModal = [];
let pos = 0;
while ((pos = c.indexOf('setIsListingModalOpen(false)', pos)) !== -1) {
  allCloseModal.push(pos);
  pos++;
}
console.log('All setIsListingModalOpen(false) positions:', allCloseModal);
allCloseModal.forEach(p => console.log('  at', p, ':', JSON.stringify(c.substring(p-80, p+60))));
