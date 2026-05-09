const fs = require('fs');
const filePath = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Fix 1: Button with type="submit" — replace with native button
const oldSubmitBtn = content.indexOf('<Button \r\n                                              type="submit" \r\n                                              disabled={isSubmitting}');
if (oldSubmitBtn > -1) {
  const endBtn = content.indexOf('</Button>', oldSubmitBtn) + '</Button>'.length;
  const oldBlock = content.substring(oldSubmitBtn, endBtn);
  const newBlock = `<button type="submit" disabled={isSubmitting} className="flex-1 py-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-emerald-600/20 disabled:opacity-50 cursor-pointer">
                                              {isSubmitting ? (editingListing ? 'Updating...' : 'Processing...') : (editingListing ? 'Update Listing' : 'Publish Surplus Batch')}
                                            </button>`;
  content = content.substring(0, oldSubmitBtn) + newBlock + content.substring(endBtn);
  console.log('✅ Fixed Button type=submit -> native button');
} else {
  console.log('⚠️  Button type=submit not found (may already be fixed)');
}

// Fix 2: Escalation form submit button (line ~2905)
const oldEscBtn = content.indexOf('<Button type="submit"');
if (oldEscBtn > -1) {
  const endEsc = content.indexOf('</Button>', oldEscBtn) + '</Button>'.length;
  const escBlock = content.substring(oldEscBtn, endEsc);
  // Replace opening tag only
  content = content.substring(0, oldEscBtn) + escBlock.replace('<Button type="submit"', '<button type="submit"').replace('</Button>', '</button>') + content.substring(endEsc);
  console.log('✅ Fixed escalation Button type=submit');
} else {
  console.log('ℹ️  No more Button type=submit found');
}

// Fix 3: Badge variant="outline" (line ~2446) — change to neutral
const badgeOutline = 'variant="outline"';
const boPos = content.indexOf(badgeOutline);
if (boPos > -1) {
  content = content.substring(0, boPos) + 'variant="neutral"' + content.substring(boPos + badgeOutline.length);
  console.log('✅ Fixed Badge variant=outline -> neutral');
}

fs.writeFileSync(filePath, content, 'utf-8');
console.log('✅ Fix 4 complete');
