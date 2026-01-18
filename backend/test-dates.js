const Database = require('better-sqlite3');

const db = new Database('./data.sqlite');

console.log('Connected to database\n');

// Test 1: Get all records
const allRecords = db.prepare('SELECT * FROM sleep ORDER BY startTime DESC').all();
console.log(`Total records in DB: ${allRecords.length}`);
console.log(`Date range: ${allRecords[allRecords.length - 1]?.startTime} to ${allRecords[0]?.startTime}\n`);

// Test 2: 30-day filter
const to = new Date();
to.setHours(23, 59, 59, 999);
const from = new Date(to);
from.setDate(from.getDate() - 30 + 1);
from.setHours(0, 0, 0, 0);

const fromStr = from.toISOString();
const toStr = to.toISOString();

// Format as local time (new frontend approach)
const pad = (n) => n.toString().padStart(2, '0');
const formatLocalDate = (d) => {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${d.getMilliseconds().toString().padStart(3, '0')}`;
};

const fromLocal = formatLocalDate(from);
const toLocal = formatLocalDate(to);

console.log('=== 30-DAY FILTER TEST (Local Time) ===');
console.log(`From: ${fromLocal}`);
console.log(`To:   ${toLocal}`);

// Query using local time format
const filteredRecords = db.prepare(
  'SELECT * FROM sleep WHERE startTime >= ? AND startTime <= ? ORDER BY startTime DESC'
).all(fromLocal, toLocal);

console.log(`\nRecords returned: ${filteredRecords.length}`);

// Check for out-of-range records
const outOfRange = filteredRecords.filter(r => {
  const recordDate = new Date(r.startTime);
  return recordDate < from || recordDate > to;
});

if (outOfRange.length > 0) {
  console.log('\n!!! OUT OF RANGE RECORDS !!!');
  outOfRange.forEach(r => {
    console.log(`  ${r.startTime}`);
  });
}

// Count unique days
const uniqueDays = new Set(filteredRecords.map(r => {
  const d = new Date(r.startTime);
  return d.toISOString().split('T')[0];
}));
console.log(`\nUnique days: ${uniqueDays.size}`);

// Check for multiple records per day
const dayCount = {};
filteredRecords.forEach(r => {
  const day = new Date(r.startTime).toISOString().split('T')[0];
  dayCount[day] = (dayCount[day] || 0) + 1;
});

const multipleDays = Object.entries(dayCount).filter(([_, count]) => count > 1);
if (multipleDays.length > 0) {
  console.log('\nDays with MULTIPLE sleep records (naps?):');
  multipleDays.forEach(([day, count]) => {
    console.log(`  ${day}: ${count} records`);
  });
}

// Show sample of records
console.log('\n=== SAMPLE FILTERED RECORDS (first 10) ===');
filteredRecords.slice(0, 10).forEach(r => {
  console.log(`  ${r.startTime} - Duration: ${r.duration}min`);
});

// Check actual date formats in DB
console.log('\n=== DATE FORMAT CHECK ===');
const sample = db.prepare('SELECT startTime FROM sleep LIMIT 3').all();
sample.forEach(r => {
  console.log(`  Raw: "${r.startTime}" | Parsed: ${new Date(r.startTime).toISOString()}`);
});

db.close();
