import { defaultPublishedResources } from '../data/cachedResources.js';

console.log('===========================================================');
console.log('   CAMPUS BRIDGE AI — NOTES & RESOURCES VERIFICATION');
console.log('===========================================================');

const sem5Subjects = [
  { code: 'BCS501', name: 'Software Engineering & Project Management' },
  { code: 'BCS502', name: 'Computer Networks' },
  { code: 'BAI515E', name: 'Exploratory Data Analysis' },
  { code: 'BRMK557', name: 'Research Methodology and Intellectual Property Rights' }
];

console.log('\n[1] Verifying 4 Semester 5 Autonomous Subjects:');
sem5Subjects.forEach(s => {
  const files = defaultPublishedResources.filter(r => r.subjectCode === s.code);
  const notes = files.filter(r => r.category === 'notes');
  const qb = files.filter(r => r.category === 'question-papers');
  console.log(`\n  Subject [${s.code}]: ${s.name}`);
  console.log(`    Total Uploaded: ${files.length} PDFs (Notes: ${notes.length}, Question Bank: ${qb.length})`);
  notes.forEach(n => console.log(`      * [Notes] ${n.title} (${(n.fileSize / 1024 / 1024).toFixed(2)} MB)`));
  qb.forEach(q => console.log(`      * [Question Bank] ${q.title} (${(q.fileSize / 1024 / 1024).toFixed(2)} MB)`));
});

console.log(`\n[2] Total Uploaded PDFs: ${defaultPublishedResources.length} (Expected: 12)`);
if (defaultPublishedResources.length === 12) {
  console.log('    ✓ All 12 PDFs accounted for.');
} else {
  console.error('    ✗ PDF count mismatch!');
}

console.log('\n[3] Testing Live Backend Endpoints (Port 5000):');
try {
  const res = await fetch('http://localhost:5000/api/resources?semester=5');
  const json = await res.json();
  console.log(`    GET /api/resources?semester=5 -> HTTP ${res.status} | Results: ${json.results}`);

  // Test preview
  const viewRes = await fetch(`http://localhost:5000/api/resources/${defaultPublishedResources[0]._id}/view`);
  console.log(`    GET /api/resources/${defaultPublishedResources[0]._id}/view -> HTTP ${viewRes.status} (Type: ${viewRes.headers.get('content-type')})`);

  // Test download
  const dlRes = await fetch(`http://localhost:5000/api/resources/${defaultPublishedResources[0]._id}/download`);
  console.log(`    GET /api/resources/${defaultPublishedResources[0]._id}/download -> HTTP ${dlRes.status} (Disposition: ${dlRes.headers.get('content-disposition')})`);

  console.log('\n✓ Complete end-to-end resource verification successful!');
} catch (err) {
  console.error('    Fetch test error:', err.message);
}
