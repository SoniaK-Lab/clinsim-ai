import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {initialState,transition,assessment,validateCase} from "../src/simulation.mjs";
const cases=JSON.parse(readFileSync(new URL("../data/cases.json",import.meta.url),"utf8"));
for(const c of cases) {
 test(c.id+" complete and reset",()=>{
  let s=initialState(c);
  assert.throws(()=>transition(c,s,{type:"submit"}));
  assert.throws(()=>transition(c,s,{type:"diagnosis",id:"invalid"}));
  for(let i=0;i<c.findings.length+1;i++) s=transition(c,s,{type:"reveal"});
  assert.equal(s.revealed,c.findings.length);
  s=transition(c,s,{type:"diagnosis",id:c.bestDiagnosis});
  s=transition(c,s,{type:"nextStep",id:c.bestNextStep});
  s=transition(c,s,{type:"submit"});
  assert.equal(assessment(c,s).total,2);
  assert.equal(assessment(c,s).historyCoverage,1);
  assert.throws(()=>transition(c,s,{type:"reveal"}));
  assert.deepEqual(transition(c,s,{type:"reset"}),initialState(c));
 });
 test(c.id+" incorrect answers",()=>{
  let s=initialState(c);
  s=transition(c,s,{type:"diagnosis",id:c.diagnoses.find(o=>o.id!==c.bestDiagnosis).id});
  s=transition(c,s,{type:"nextStep",id:c.nextSteps.find(o=>o.id!==c.bestNextStep).id});
  s=transition(c,s,{type:"submit"});
  assert.equal(assessment(c,s).total,0);
 });
}
test("invalid case rejected",()=>assert.throws(()=>validateCase({id:"bad",findings:[]})));
