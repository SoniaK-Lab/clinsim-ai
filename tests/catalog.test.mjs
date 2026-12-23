import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {validateCase} from "../src/simulation.mjs";
const cases=JSON.parse(readFileSync(new URL("../data/cases.json",import.meta.url),"utf8"));
test("catalog contains unique case IDs",()=>{assert.ok(cases.length>0);assert.equal(new Set(cases.map(c=>c.id)).size,cases.length);});
for(const c of cases) test(c.id+" catalog integrity",()=>{
 validateCase(c);
 for(const key of ["title","presentation","diagnosisRationale","nextStepRationale","keyLearning"]) assert.ok(typeof c[key]==="string"&&c[key].trim());
 assert.ok(c.patient.name&&c.patient.meta.includes("فرضی"));
 assert.ok(c.findings.every(f=>f.label&&f.value));
 assert.ok(c.patientDialogue.length&&c.patientDialogue.every(d=>typeof d.answer==="string"&&d.answer.trim()&&Array.isArray(d.keywords)&&d.keywords.length&&d.keywords.every(k=>typeof k==="string"&&k.trim())));
});
