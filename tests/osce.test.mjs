import test from "node:test";
import assert from "node:assert/strict";
import {evaluateOSCE,recommendPractice} from "../src/osce.mjs";
const rubric=[{id:"history",domain:"history",weight:2},{id:"safety",domain:"safety",weight:3,critical:true}];
test("weighted partial credit",()=>{const r=evaluateOSCE(rubric,{history:0.5,safety:1});assert.equal(r.percent,80);assert.equal(r.complete,true);});
test("critical omission remains visible",()=>{const r=evaluateOSCE(rubric,{history:1,safety:0});assert.deepEqual(r.critical,["safety"]);});
test("missing evidence is not complete",()=>{const r=evaluateOSCE(rubric,{history:1});assert.equal(r.complete,false);assert.deepEqual(r.missing,["safety"]);assert.equal(recommendPractice(r,[]).status,"incomplete");});
test("invalid observations and duplicate IDs rejected",()=>{assert.throws(()=>evaluateOSCE(rubric,{history:2}));assert.throws(()=>evaluateOSCE([rubric[0],rubric[0]],{}));});
test("recommend practice for weakest domain",()=>{const r=evaluateOSCE(rubric,{history:1,safety:0});assert.deepEqual(recommendPractice(r,[{id:"A",learningDomains:["safety"]},{id:"B",learningDomains:["history"]}]).caseIds,["A"]);});
