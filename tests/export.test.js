const test=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),P=require('../engine');
test('export keeps negative amounts numeric and protects free text',()=>{
 const rows=P.run(...['activity','bank'].map(n=>fs.readFileSync('examples/'+n+'.csv','utf8')));
 const csv=P.report(rows,[{key:rows[0].key,note:'=bad'}]);
 a.ok(csv.includes('"-12.50"'));a.ok(csv.includes('"\'=bad"'));
});
