const fs = require('fs');
let code = fs.readFileSync('src/components/Dashboard.tsx', 'utf8');

const oldState = `const [reportForm, setReportForm] = useState({
      type: 'Cooked Meals',
      location_name: '',
      severity: 'Medium',
      description: '',
      image: null as File | null,
      latitude: null as number | null,
      longitude: null as number | null
    });`;

const newState = `const [reportForm, setReportForm] = useState({
      title: '',
      type: 'Cooked Meals',
      location_name: '',
      severity: 'Medium',
      description: '',
      latitude: null as string | number | null,
      longitude: null as string | number | null,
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
    });`;

code = code.replace(oldState, newState);

const oldReset = `setReportForm({
          type: 'Cooked Meals',
          location_name: '',
          severity: 'Medium',
          description: '',
          image: null,
          latitude: null,
          longitude: null
        });`;

const newReset = `setReportForm({
      title: '',
      type: 'Cooked Meals',
      location_name: '',
      severity: 'Medium',
      description: '',
      latitude: null,
      longitude: null,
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
    });`;

code = code.replace(oldReset, newReset);

fs.writeFileSync('src/components/Dashboard.tsx', code);
console.log('Fixed reportForm initialization and reset');
