// Formative educational prototype. Rubrics require educator approval.
export function evaluateOSCE(rubric, observations) {
  if (!Array.isArray(rubric) || !rubric.length || !observations || typeof observations !== "object") throw new TypeError("Invalid assessment");
  const ids=new Set(), domains=new Map(), critical=[], missing=[];
  let earned=0, maximum=0;
  for(const item of rubric) {
    if(!item || typeof item.id!=="string" || !item.id || ids.has(item.id) || typeof item.domain!=="string" || !item.domain || !Number.isFinite(item.weight) || item.weight<=0) throw new TypeError("Invalid rubric item");
    ids.add(item.id);
    const value=Object.hasOwn(observations,item.id)?observations[item.id]:null;
    if(value!==null && ![0,0.5,1].includes(value)) throw new TypeError("Invalid observation");
    const d=domains.get(item.domain)||{earned:0,maximum:0,observed:0};
    d.maximum+=item.weight; maximum+=item.weight;
    if(value===null) missing.push(item.id);
    else {d.earned+=value*item.weight;earned+=value*item.weight;d.observed++;}
    if(item.critical===true && value!==1) critical.push(item.id);
    domains.set(item.domain,d);
  }
  return {earned,maximum,percent:100*earned/maximum,complete:missing.length===0,missing,critical,domains:Array.from(domains,([domain,d])=>({domain,...d,percent:100*d.earned/d.maximum})),formativeOnly:true};
}
export function recommendPractice(result, catalog) {
  if(!result.complete) return {status:"incomplete",caseIds:[]};
  const priorities=[...result.domains].sort((a,b)=>a.percent-b.percent||a.domain.localeCompare(b.domain));
  const domain=priorities[0]?.domain;
  return {status:"practice",domain,caseIds:catalog.filter(c=>Array.isArray(c.learningDomains)&&c.learningDomains.includes(domain)).map(c=>c.id)};
}
