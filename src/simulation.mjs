// Educational simulation only; never use for patient care.
export function validateCase(c) {
  if (!c || typeof c.id !== "string" || !Array.isArray(c.findings) || !c.findings.length) throw new TypeError("Invalid case");
  for (const [options, answer] of [[c.diagnoses,c.bestDiagnosis],[c.nextSteps,c.bestNextStep]]) {
    if (!Array.isArray(options) || !options.length || options.some(o=>!o || typeof o.id !== "string" || !o.id) || new Set(options.map(o=>o.id)).size!==options.length || !options.some(o=>o.id===answer)) throw new TypeError("Invalid decision options");
  }
  return c;
}
export function initialState(c) {
  validateCase(c);
  return Object.freeze({caseId:c.id,revealed:0,diagnosis:null,nextStep:null,submitted:false});
}
export function transition(c,s,event) {
  validateCase(c);
  if(s.caseId!==c.id) throw new Error("Case mismatch");
  if(event.type==="reset") return initialState(c);
  if(s.submitted) throw new Error("Session completed");
  const next={...s};
  switch(event.type) {
    case "reveal": next.revealed=Math.min(c.findings.length,s.revealed+1); break;
    case "diagnosis":
    case "nextStep": {
      const options=event.type==="diagnosis"?c.diagnoses:c.nextSteps;
      if(!options.some(o=>o.id===event.id)) throw new Error("Unknown option");
      next[event.type]=event.id; break;
    }
    case "submit":
      if(!s.diagnosis || !s.nextStep) throw new Error("Incomplete decisions");
      next.submitted=true; break;
    default: throw new Error("Unknown event");
  }
  return Object.freeze(next);
}
export function assessment(c,s) {
  if(s.caseId!==c.id || !s.submitted) throw new Error("No completed session");
  const diagnosis=Number(s.diagnosis===c.bestDiagnosis);
  const nextStep=Number(s.nextStep===c.bestNextStep);
  return Object.freeze({diagnosis,nextStep,total:diagnosis+nextStep,max:2,historyCoverage:s.revealed/c.findings.length});
}
