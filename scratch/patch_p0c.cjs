const fs = require('fs');
const filePath = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// 1. Find exact Active Monitoring block (look around position 108212)
const amPos = content.indexOf('Active Monitoring</span>', 108000);
if (amPos > -1) {
  // Find the containing div opening — go back to find the <div className="flex items-center gap-2">
  const divStart = content.lastIndexOf('<div className="flex items-center justify-between pt-6 border-t border-gray-100">', amPos);
  if (divStart > -1) {
    // Find the closing </div> of this block
    // Count nesting from divStart
    let depth = 0;
    let i = divStart;
    let closingPos = -1;
    while (i < content.length) {
      if (content[i] === '<' && content[i+1] !== '/') {
        // Opening tag - check if self-closing
        const tagEnd = content.indexOf('>', i);
        if (content[tagEnd-1] !== '/') depth++;
        i = tagEnd + 1;
      } else if (content[i] === '<' && content[i+1] === '/') {
        depth--;
        const tagEnd = content.indexOf('>', i);
        if (depth === 0) { closingPos = tagEnd + 1; break; }
        i = tagEnd + 1;
      } else {
        i++;
      }
    }
    if (closingPos > -1) {
      const oldBlock = content.substring(divStart, closingPos);
      console.log('Found old action block, length:', oldBlock.length);
      console.log('Preview:', JSON.stringify(oldBlock.substring(0, 100)));
      
      const newBlock = `<div className="mb-4">
                                          <ExpiryBadge expiryAt={listing.expiry_at} />
                                        </div>
                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100 gap-2 flex-wrap">
                                          {userProfile?.category === 'donor' && listing.status !== 'Completed' ? (
                                            <div className="flex gap-2 w-full">
                                              <Button
                                                onClick={() => handleEditListing(listing)}
                                                className="flex-1 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 h-11 text-[9px] font-black uppercase tracking-widest transition-all border border-gray-200"
                                              >
                                                Edit
                                              </Button>
                                              <Button
                                                onClick={() => handleMarkListingCompleted(listing.id, listing.food_type)}
                                                className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 h-11 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all"
                                              >
                                                <CheckCircle size={12} className="mr-1 inline" /> Mark Completed
                                              </Button>
                                            </div>
                                          ) : userProfile?.category === 'donor' && listing.status === 'Completed' ? (
                                            <div className="flex items-center gap-2 w-full">
                                              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                                                <CheckCircle size={14} />
                                              </div>
                                              <span className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Redistribution Complete</span>
                                            </div>
                                          ) : (
                                            <>
                                              <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                                                  <Activity size={14} />
                                                </div>
                                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Active Monitoring</span>
                                              </div>
                                              <Button
                                                onClick={() => userProfile?.category === 'acceptor' ? setSelectedListing(listing) : handleViewListingDetails(listing.id)}
                                                className="rounded-xl bg-black px-6 h-11 text-[9px] font-black uppercase tracking-widest shadow-lg shadow-black/10 hover:bg-emerald-600 hover:shadow-emerald-500/20 transition-all"
                                              >
                                                {userProfile?.category === 'acceptor' ? 'Accept Rescue' : 'View Logistics'} <ChevronRight size={12} />
                                              </Button>
                                            </>
                                          )}
                                        </div>`;
      
      content = content.substring(0, divStart) + newBlock + content.substring(closingPos);
      console.log('✅ Action buttons + ExpiryBadge injected');
    } else {
      console.log('⚠️  Could not find closing tag of action block');
    }
  } else {
    console.log('⚠️  Could not find opening div of action block');
  }
} else {
  console.log('⚠️  Active Monitoring not found after 108000');
}

// 2. Fix the broken AI concat if present
const brokenSyntax = `'urgent'). + '`;
const bPos = content.indexOf(brokenSyntax);
if (bPos > -1) {
  content = content.substring(0, bPos) + `'urgent') + '` + content.substring(bPos + brokenSyntax.length);
  console.log('✅ Fixed broken concat syntax');
} else {
  console.log('ℹ️  Broken concat not found (already correct)');
}

// 3. Verify no duplicate expiryInfo variable  
const expiryInfoCount = (content.match(/const expiryInfo = /g) || []).length;
console.log('expiryInfo declarations count:', expiryInfoCount, '(should be 1)');

fs.writeFileSync(filePath, content, 'utf-8');
console.log('✅ Patch 3 complete');
