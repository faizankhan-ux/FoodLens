const fs = require('fs');
const content = fs.readFileSync('src/components/Dashboard.tsx', 'utf-8');

const statesMatch = content.matchAll(/const \[(\w+),\s*(?:set\w+)\]\s*=\s*useState/g);
const states = Array.from(statesMatch).map(m => m[1]);

const funcsMatch = content.matchAll(/const (\w+) = (?:async )?\(.*?\)\s*(?::\s*[^=]+)?\s*=>/g);
const funcs = Array.from(funcsMatch).map(m => m[1]);

// add some missing functions that might not match the regex
const missingFuncs = ['setIsListingModalOpen', 'setIsReportModalOpen', 'setReportSuccess', 'setIsDetailModalOpen', 'setIsListingDetailModalOpen', 'setReportForm'];
const allProps = [...new Set([...states, ...funcs, ...missingFuncs])];

let importsBlock = content.substring(0, content.indexOf('export function Dashboard() {'));
importsBlock = importsBlock.replace(/import \{ supabase \}.*\n/g, '');

const mainStartIndex = content.indexOf('<main>');
const mainEndIndex = content.indexOf('</main>') + 7;
let mainContent = content.substring(mainStartIndex, mainEndIndex);

// We'll return just the inner part of <main> to keep it clean, or keep <main> inside Dashboard.tsx.
// Let's replace the whole main.

const componentTemplate = (name) => `
${importsBlock}
export const ${name} = (props: any) => {
  const {
    ${allProps.join(',\n    ')}
  } = props;

  return (
    ${mainContent}
  );
};
`;

fs.writeFileSync('src/components/DonorDashboard.tsx', componentTemplate('DonorDashboard'));
fs.writeFileSync('src/components/AcceptorDashboard.tsx', componentTemplate('AcceptorDashboard'));

console.log('Created DonorDashboard.tsx and AcceptorDashboard.tsx');
