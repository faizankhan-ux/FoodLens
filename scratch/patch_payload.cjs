const fs = require('fs');
const filePath = 'c:/Users/lenovo/Documents/HACKATHON/team-30/src/components/Dashboard.tsx';
let content = fs.readFileSync(filePath, 'utf-8');

// The payload block uses LF-only (no CRLF), and uses template literals internally
// So we search using indexOf with LF

const payloadIdx = content.indexOf("      const payload = {\n        reported_by: user.id,\n        requester_id: user.id,\n        category: reportForm.type,");

if (payloadIdx === -1) {
  console.log('WARN: payload block not found with LF');
  process.exit(0);
}

// Find the end of the payload block (after the insert call and error handler)
const endMarker = "addNotification(\"Operational escalation published successfully!\");\n      fetchRedistributionRequests();\n    } catch (error) {\n      console.error(\"Escalation Error:\", error);\n      alert(error.message || \"Failed to publish escalation.\");\n    } finally {";
const endIdx = content.indexOf(endMarker);

if (endIdx === -1) {
  console.log('WARN: end marker not found');
  // Try to locate it differently
  const altIdx = content.indexOf('fetchRedistributionRequests();\n    } catch (error)');
  console.log('Alt marker at:', altIdx);
  process.exit(0);
}

const before = content.substring(0, payloadIdx);
const after  = content.substring(endIdx + endMarker.length);

const NEW_BLOCK = `      const operationalTitle = reportForm.title || ('ESCALATION: ' + reportForm.category);

      const payload = {
        reported_by: user.id,
        requester_id: user.id,
        category: reportForm.category,
        title: operationalTitle,
        location_name: reportForm.location_name,
        latitude: lat,
        longitude: lng,
        description: reportForm.description,
        priority_level: priorityMap[reportForm.severity] || 'medium',
        severity: reportForm.severity,
        estimated_meals: reportForm.estimated_meals ? parseInt(reportForm.estimated_meals) : null,
        quantity: reportForm.quantity || null,
        expiry_deadline: reportForm.expiry_deadline || null,
        support_type: reportForm.support_type || 'NGO Pickup',
        escalation_status: 'Pending',
        status: 'Active',
        created_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('redistribution_requests')
        .insert([payload]);

      if (error) {
        console.warn('Full payload failed, retrying minimal:', error.message);
        const minPayload = {
          reported_by: user.id, requester_id: user.id,
          category: reportForm.category, title: operationalTitle,
          location_name: reportForm.location_name,
          latitude: lat, longitude: lng,
          description: reportForm.description,
          priority_level: priorityMap[reportForm.severity] || 'medium',
          severity: reportForm.severity,
          escalation_status: 'Pending', status: 'Active',
        };
        const { error: e2 } = await supabase.from('redistribution_requests').insert([minPayload]);
        if (e2) throw e2;
      }

      setActivityFeed((prev) => [{
        text: 'URGENT ESCALATION: ' + operationalTitle + ' — NGOs alerted.',
        time: 'Now', color: 'text-rose-500'
      }, ...prev.slice(0, 4)]);

      setReportSuccess(true);
      addNotification('Operational escalation published! NGOs alerted in real-time.');
      fetchRedistributionRequests();
    } catch (error: any) {
      console.error('Escalation Error:', error);
      addNotification(error.message || 'Failed to publish escalation. Please try again.');
    } finally {`;

content = before + NEW_BLOCK + after;
fs.writeFileSync(filePath, content, 'utf-8');
console.log('SUCCESS: payload + error handler replaced');
