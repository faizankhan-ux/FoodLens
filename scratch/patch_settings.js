const fs = require('fs');
const path = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(path, 'utf-8');

// Fix updateSetting - change .update().eq() to .upsert() and remove throw/revert/notification
const oldBlock = `.update({ [key]: value, updated_at: new Date().toISOString() })\r\n        .eq('id', user.id);\r\n\r\n      if (error) throw error;\r\n    } catch (error: any) {\r\n      console.error('Error updating setting:', error);\r\n      fetchSettings(); // Revert\r\n      addNotification("Failed to update setting.");`;

const newBlock = `.upsert({ id: user.id, [key]: value, updated_at: new Date().toISOString() }, { onConflict: 'id' });\r\n\r\n      if (error) console.warn('Dashboard: user_settings unavailable:', error.message);\r\n    } catch (error: any) {\r\n      console.warn('Dashboard: updateSetting error:', error.message);`;

if (content.includes(oldBlock)) {
  content = content.replace(oldBlock, newBlock);
  fs.writeFileSync(path, content, 'utf-8');
  console.log('SUCCESS: updateSetting patched');
} else {
  console.log('NOT FOUND - dumping nearby bytes...');
  const idx = content.indexOf('.update({ [key]');
  if (idx > -1) {
    // Show the exact chars around it as hex-friendly output
    const snippet = content.substring(idx, idx + 250);
    console.log(JSON.stringify(snippet));
  }
}
