import { en } from '../src/localization/en/index.ts';
import { ta } from '../src/localization/ta/index.ts';
import { hi } from '../src/localization/hi/index.ts';

function getKeys(obj, prefix = '') {
  let keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys = keys.concat(getKeys(v, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys.sort();
}

const enKeys = getKeys(en);
const taKeys = getKeys(ta);
const hiKeys = getKeys(hi);

console.log(`Audited Keys Count:`);
console.log(`- English (en): ${enKeys.length} keys`);
console.log(`- Tamil   (ta): ${taKeys.length} keys`);
console.log(`- Hindi   (hi): ${hiKeys.length} keys`);

let errors = 0;

// Compare en and ta
const missingInTa = enKeys.filter(k => !taKeys.includes(k));
const extraInTa = taKeys.filter(k => !enKeys.includes(k));
if (missingInTa.length > 0) {
  console.error(`❌ Missing in Tamil:`, missingInTa);
  errors++;
}
if (extraInTa.length > 0) {
  console.error(`❌ Extra in Tamil:`, extraInTa);
  errors++;
}

// Compare en and hi
const missingInHi = enKeys.filter(k => !hiKeys.includes(k));
const extraInHi = hiKeys.filter(k => !enKeys.includes(k));
if (missingInHi.length > 0) {
  console.error(`❌ Missing in Hindi:`, missingInHi);
  errors++;
}
if (extraInHi.length > 0) {
  console.error(`❌ Extra in Hindi:`, extraInHi);
  errors++;
}

if (errors === 0) {
  console.log(`✅ SUCCESS: All three dictionaries (EN, TA, HI) have 100% equivalent keys!`);
} else {
  process.exit(1);
}
