const fs = require('fs');
const filePath = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Find the exact block by reading bytes around line 2084-2090
// The file has CRLF in this area
const OLD = '<Button \r\n                                              type="submit" \r\n                                              disabled={isSubmitting}\r\n                                              className="flex-1 py-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-emerald-600/20"\r\n                                            >\r\n                                              {isSubmitting ? (editingListing ? \'Updating...\' : \'Processing...\') : (editingListing ? \'Update Listing\' : \'Publish Surplus Batch\')}\r\n                                            </Button>';

const NEW = '<button type="submit" disabled={isSubmitting} className="flex-1 py-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-emerald-600/20 disabled:opacity-50">\r\n                                              {isSubmitting ? (editingListing ? \'Updating...\' : \'Processing...\') : (editingListing ? \'Update Listing\' : \'Publish Surplus Batch\')}\r\n                                            </button>';

if (content.includes(OLD)) {
  content = content.replace(OLD, NEW);
  console.log('✅ Fixed Button type=submit (CRLF match)');
} else {
  // Try without the template literal escaping issues - use indexOf
  const pos = content.indexOf('<Button \r\n                                              type="submit"');
  if (pos > -1) {
    const endTag = content.indexOf('</Button>', pos) + '</Button>'.length;
    const block = content.substring(pos, endTag);
    console.log('Found block at', pos, 'length', block.length);
    console.log('Block:', JSON.stringify(block));
    const fixedBlock = block.replace('<Button \r\n', '<button\r\n').replace('</Button>', '</button>');
    content = content.substring(0, pos) + fixedBlock + content.substring(endTag);
    console.log('✅ Fixed via indexOf');
  } else {
    console.log('⚠️  Still not found');
  }
}

fs.writeFileSync(filePath, content, 'utf-8');
