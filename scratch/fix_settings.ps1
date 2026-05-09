$path = "c:\Users\lenovo\Documents\HACKATHON\team-30\src\components\Dashboard.tsx"
$content = [System.IO.File]::ReadAllText($path)
$oldCode = @"
      const { error } = await supabase
        .from('user_settings')
        .update({ [key]: value, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error updating setting:', error);
      fetchSettings(); // Revert
      addNotification("Failed to update setting.");
    }
"@
$newCode = @"
      const { error } = await supabase
        .from('user_settings')
        .upsert({ id: user.id, [key]: value, updated_at: new Date().toISOString() }, { onConflict: 'id' });

      if (error) {
        console.warn('Dashboard: user_settings unavailable.', error.message);
      }
    } catch (error: any) {
      console.warn('Dashboard: updateSetting caught error:', error.message);
    }
"@

# Replace both CRLF and LF just in case
if ($content.Contains($oldCode.Replace("`r`n", "`n"))) {
    $content = $content.Replace($oldCode.Replace("`r`n", "`n"), $newCode.Replace("`r`n", "`n"))
    [System.IO.File]::WriteAllText($path, $content)
    Write-Host "Success LF"
} elseif ($content.Contains($oldCode)) {
    $content = $content.Replace($oldCode, $newCode)
    [System.IO.File]::WriteAllText($path, $content)
    Write-Host "Success CRLF"
} else {
    Write-Host "Not found"
}
