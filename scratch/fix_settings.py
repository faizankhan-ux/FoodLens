
import os

file_path = r'c:\Users\lenovo\Documents\HACKATHON\team-30\src\components\Dashboard.tsx'

with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace update with upsert and fix error handling
old_code = """    try {
      const { error } = await supabase
        .from('user_settings')
        .update({ [key]: value, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error updating setting:', error);
      fetchSettings(); // Revert
      addNotification("Failed to update setting.");
    }"""

new_code = """    try {
      const { error } = await supabase
        .from('user_settings')
        .upsert({ id: user.id, [key]: value, updated_at: new Date().toISOString() }, { onConflict: 'id' });

      if (error) {
        console.warn('Dashboard: user_settings unavailable.', error.message);
      }
    } catch (error: any) {
      console.warn('Dashboard: updateSetting caught error:', error.message);
    }"""

if old_code in content:
    new_content = content.replace(old_code, new_code)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    print("Success")
else:
    # Try with CRLF
    old_code_crlf = old_code.replace('\n', '\r\n')
    if old_code_crlf in content:
        new_content = content.replace(old_code_crlf, new_code.replace('\n', '\r\n'))
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print("Success CRLF")
    else:
        print("Not found")
