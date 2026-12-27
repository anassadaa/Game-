const assert = require('node:assert/strict');
const fs = require('node:fs');
let html = '';
try { html = fs.readFileSync('index.html', 'utf8'); } catch {}
assert.ok(html.includes('id="case-data"'), 'Missing puzzle case data');
const data = JSON.parse(html.match(/<script type="application\/json" id="case-data">([\s\S]*?)<\/script>/)[1]);
assert.equal(data.length, 3);
assert.deepEqual(data.map(c => c.options[c.correct]), ['Leena · Glass Bird', 'Moon Atlas · 20:12', 'Maps · Noor']);
for (const c of data) { assert.equal(new Set(c.options).size, c.options.length); assert.ok(c.hint && c.solution && c.clues.length >= 3); }
assert.ok(html.includes('aria-live="polite"'));
assert.ok(html.includes('id="hint"') && html.includes('id="next"') && html.includes('id="reset"'));
assert.ok(!/https?:\/\//.test(html), 'No network dependencies');
console.log('Sample data, solution choices, controls, and network-free packaging pass.');
