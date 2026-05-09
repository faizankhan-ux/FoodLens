const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

// 1. Update reportForm state
code = code.replace(/const \[reportForm, setReportForm\] = useState\(\{[\s\S]*?latitude: '',\s*longitude: ''\s*\}\);/, `const [reportForm, setReportForm] = useState({
      type: 'Urgent Food Expiry',
      title: '',
      location_name: '',
      severity: 'Medium',
      description: '',
      latitude: '',
      longitude: '',
      support_type: '',
      estimated_meals: '',
      quantity: '',
      expiry_deadline: '',
      pickup_window: '',
      storage_condition: '',
      freshness_status: '',
      preferred_ngo_type: '',
      rescue_radius_km: '5',
      volunteer_required: false,
      emergency_broadcast: false,
      contact_person: '',
      contact_phone: '',
      alternate_contact: '',
      special_instructions: '',
      transportation_needed: false,
      landmark: '',
      organization_name: ''
    });`);

// 2. Update handleRequestRedistribution
const handleStart = code.indexOf('const handleRequestRedistribution = async');
const handleEnd = code.indexOf('};', handleStart) + 2;

const newHandle = `const handleRequestRedistribution = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsReporting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("No user found");

      const lat = reportForm.latitude || (Math.random() * 0.05 + 15.34); 
      const lng = reportForm.longitude || (Math.random() * 0.05 + 75.10);

      const { error } = await supabase.from('redistribution_requests').insert([{
        requester_id: user.id,
        title: reportForm.title || reportForm.type,
        location_name: reportForm.location_name,
        latitude: lat,
        longitude: lng,
        description: reportForm.description,
        status: 'pending',
        urgency: reportForm.severity,
        support_type: reportForm.support_type,
        estimated_meals: parseInt(reportForm.estimated_meals) || null,
        quantity: reportForm.quantity,
        expiry_deadline: reportForm.expiry_deadline ? new Date(reportForm.expiry_deadline).toISOString() : null,
        pickup_window: reportForm.pickup_window,
        storage_condition: reportForm.storage_condition,
        freshness_status: reportForm.freshness_status,
        preferred_ngo_type: reportForm.preferred_ngo_type,
        rescue_radius_km: parseInt(reportForm.rescue_radius_km) || 5,
        volunteer_required: reportForm.volunteer_required,
        emergency_broadcast: reportForm.emergency_broadcast,
        contact_person: reportForm.contact_person,
        contact_phone: reportForm.contact_phone,
        alternate_contact: reportForm.alternate_contact,
        special_instructions: reportForm.special_instructions,
        transportation_needed: reportForm.transportation_needed,
        landmark: reportForm.landmark,
        organization_name: reportForm.organization_name
      }]);

      if (error) throw error;
      
      setReportSuccess(true);
      addNotification("Redistribution request submitted successfully.");
      setReportForm({
        type: 'Urgent Food Expiry',
        title: '',
        location_name: '',
        severity: 'Medium',
        description: '',
        latitude: '',
        longitude: '',
        support_type: '',
        estimated_meals: '',
        quantity: '',
        expiry_deadline: '',
        pickup_window: '',
        storage_condition: '',
        freshness_status: '',
        preferred_ngo_type: '',
        rescue_radius_km: '5',
        volunteer_required: false,
        emergency_broadcast: false,
        contact_person: '',
        contact_phone: '',
        alternate_contact: '',
        special_instructions: '',
        transportation_needed: false,
        landmark: '',
        organization_name: ''
      });
      fetchRedistributionRequests();
    } catch (error) {
      console.error('Error submitting report:', error);
      addNotification("Error submitting request. Please try again.");
    } finally {
      setIsReporting(false);
    }
  };`;

code = code.substring(0, handleStart) + newHandle + code.substring(handleEnd);

fs.writeFileSync('src/components/Dashboard.tsx', code);
console.log('Done modifying state and handler');
