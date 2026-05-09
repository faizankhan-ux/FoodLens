const fs = require('fs');
const filePath = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// Position 97902 has: <Button \r\n                                             type="submit" 
// We need to replace the entire Button..../Button> block at this position
const btnPos = 97902 - 27; // go back to find '<Button '
// Actually find '<Button ' just before pos 97902
const searchFrom = 97800;
const BtnStart = content.lastIndexOf('<Button ', 97902);
const BtnEnd = content.indexOf('</Button>', BtnStart) + '</Button>'.length;

console.log('Button block from', BtnStart, 'to', BtnEnd);
const oldBlock = content.substring(BtnStart, BtnEnd);
console.log('Old block:', JSON.stringify(oldBlock));

// Build replacement - extract className and content
const classMatch = oldBlock.match(/className="([^"]+)"/);
const innerContent = oldBlock.match(/>\r?\n([\s\S]+?)\r?\n\s*<\/Button>/);
console.log('className:', classMatch?.[1]);
console.log('inner:', innerContent?.[1]);

const className = classMatch ? classMatch[1] : 'flex-1 py-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-emerald-600/20';

const newBlock = `<button\r\n                                              type="submit"\r\n                                              disabled={isSubmitting}\r\n                                              className="${className} disabled:opacity-50"\r\n                                            >\r\n                                              {isSubmitting ? (editingListing ? 'Updating...' : 'Processing...') : (editingListing ? 'Update Listing' : 'Publish Surplus Batch')}\r\n                                            </button>`;

content = content.substring(0, BtnStart) + newBlock + content.substring(BtnEnd);
fs.writeFileSync(filePath, content, 'utf-8');
console.log('✅ Button replaced at position', BtnStart);
