const fs = require('fs');
const content = fs.readFileSync('src/components/Dashboard.tsx', 'utf-8');

const statesMatch = content.matchAll(/const \[(\w+),\s*(?:set\w+)\]\s*=\s*useState/g);
const states = Array.from(statesMatch).map(m => m[1]);

const funcsMatch = content.matchAll(/const (\w+) = (?:async )?\(.*?\)\s*(?::\s*[^=]+)?\s*=>/g);
const funcs = Array.from(funcsMatch).map(m => m[1]);

const missingFuncs = ['setIsListingModalOpen', 'setIsReportModalOpen', 'setReportSuccess', 'setIsDetailModalOpen', 'setIsListingDetailModalOpen', 'setReportForm'];
const allProps = [...new Set([...states, ...funcs, ...missingFuncs])];

const propsObjectString = allProps.join(', ');

const mainStartIndex = content.indexOf('<main>');
const mainEndIndex = content.indexOf('</main>') + 7;

const newMainContent = `        <main>
          {userProfile?.category === 'acceptor' ? (
            <AcceptorDashboard {...{ ${propsObjectString} }} />
          ) : (
            <DonorDashboard {...{ ${propsObjectString} }} />
          )}
        </main>`;

const newDashboardContent = content.substring(0, mainStartIndex) + newMainContent + content.substring(mainEndIndex);

let finalDashboard = newDashboardContent.replace(
  "import { Onboarding } from './Onboarding';",
  "import { Onboarding } from './Onboarding';\nimport { DonorDashboard } from './DonorDashboard';\nimport { AcceptorDashboard } from './AcceptorDashboard';"
);

fs.writeFileSync('src/components/Dashboard.tsx', finalDashboard);
console.log('Dashboard.tsx updated with props object.');
