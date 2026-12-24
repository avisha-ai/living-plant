const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
vm.runInThisContext(fs.readFileSync(__dirname+'/engine.js','utf8'))
const rows=require('./records.json').points,ref=require('./reference.json').points
assert.equal(rows.length,30)
let diffs=[]
for(const p of rows){
 const r=AvishaCalc.EX.solve(p.input),b=ref.find(x=>x.id===p.id)
 assert.equal(r.status,p.status);assert.equal(r.status,b.status)
 assert.equal(r.unsupported?.code??null,p.unsupported)
 assert.equal(b.unsupported,p.unsupported)
 const steps=JSON.parse(JSON.stringify(r.trace))
 assert.equal(steps.length,p.trace.length)
 steps.forEach((s,i)=>{const a=p.trace[i]; assert.equal(s.id,a.id);assert.equal(s.result.unit,a.result.unit);assert.ok(Math.abs(s.result.value-a.result.value)<=1e-10*Math.max(1,Math.abs(a.result.value)),s.id)})
 if(r.status==='ok') for(const [k,v] of Object.entries({hf:r.units.LINE5.hf,NPSHa:r.units.P101.NPSHa,margin:r.units.P101.margin}))diffs.push(Math.abs(v-b.values[k]))
 else assert.ok(!steps.find(t=>t.id==='P101.margin'))
}
assert.equal(diffs.length,57);assert.ok(Math.max(...diffs)<=1e-4)
console.log('30 cases passed. Largest of 57 head differences (m)',Math.max(...diffs))
