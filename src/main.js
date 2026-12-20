import caseData from "../data/cases.json" with { type: "json" };
const clinicalCase = caseData[0];
const state = { revealed: 0, diagnosis: null, nextStep: null, submitted: false };
const $ = (id) => document.getElementById(id);
const findingsEl = $("findings"), diagnosisEl = $("diagnosis-options"), nextEl = $("next-options");
const digits = (value) => String(value).replace(/\\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
function renderFindings() {
  findingsEl.innerHTML = "";
  clinicalCase.findings.slice(0, state.revealed).forEach((finding, index) => {
    const item = document.createElement("div"); item.className = "finding";
    const number = document.createElement("span"); number.className = "finding-number"; number.textContent = digits(String(index + 1).padStart(2,"0"));
    const body = document.createElement("div"), heading = document.createElement("b"), detail = document.createElement("p");
    heading.textContent = finding.label; detail.textContent = finding.value; body.append(heading, detail); item.append(number, body); findingsEl.append(item);
  });
  $("reveal-btn").disabled = state.revealed >= clinicalCase.findings.length;
  $("reveal-btn").textContent = state.revealed >= clinicalCase.findings.length ? "همه یافته‌ها نمایش داده شد" : "＋ نمایش یافته بعدی";
  $("revealed-count").textContent = digits(state.revealed); updateProgress();
}
function renderOptions(target, options, key) {
  target.innerHTML = "";
  options.forEach(option => {
    const button = document.createElement("button"); button.type = "button"; button.className = "option-button"; button.setAttribute("aria-pressed","false");
    const marker = document.createElement("span"); marker.className = "option-marker"; marker.textContent = "○";
    const label = document.createElement("span"); label.textContent = option.label; button.append(marker,label);
    button.addEventListener("click", () => {
      if (state.submitted) return; state[key] = option.id;
      [...target.children].forEach(child => { const active = child === button; child.classList.toggle("selected",active); child.setAttribute("aria-pressed",String(active)); child.querySelector(".option-marker").textContent = active ? "●" : "○"; });
      updateProgress();
    }); target.append(button);
  });
}
function updateProgress() {
  const decisions = Number(Boolean(state.diagnosis)) + Number(Boolean(state.nextStep));
  $("decision-count").textContent = digits(decisions + "/2");
  const percent = Math.round((state.revealed / clinicalCase.findings.length)*40 + (decisions/2)*60);
  $("progress-label").textContent = digits(percent) + "٪ تکمیل"; $("progress-bar").style.width = percent + "%"; $("submit-btn").disabled = decisions !== 2;
}
function submitCase() {
  if (!state.diagnosis || !state.nextStep) return; state.submitted = true;
  const diagnosis = clinicalCase.diagnoses.find(x => x.id === state.diagnosis), next = clinicalCase.nextSteps.find(x => x.id === state.nextStep);
  const content = $("feedback-content"); content.innerHTML = "";
  [{title:"تشخیص کاری",chosen:diagnosis.label,correct:diagnosis.id===clinicalCase.bestDiagnosis,explanation:clinicalCase.diagnosisRationale},{title:"اقدام آموزشی بعدی",chosen:next.label,correct:next.id===clinicalCase.bestNextStep,explanation:clinicalCase.nextStepRationale}].forEach(item => {
    const card=document.createElement("article"); card.className="feedback-item";
    const status=document.createElement("span"); status.className="feedback-status "+(item.correct?"good":"review"); status.textContent=item.correct?"انتخاب سنجیده":"نیازمند بازبینی";
    const heading=document.createElement("h3"); heading.textContent=item.title;
    const choice=document.createElement("p"); choice.className="chosen-answer"; choice.textContent="انتخاب شما: "+item.chosen;
    const explanation=document.createElement("p"); explanation.textContent=item.explanation; card.append(status,heading,choice,explanation); content.append(card);
  });
  const takeaway=document.createElement("p"); takeaway.className="key-takeaway"; takeaway.textContent=clinicalCase.keyLearning; content.append(takeaway);
  $("feedback").hidden=false; $("feedback").scrollIntoView({behavior:"smooth",block:"start"}); $("submit-btn").disabled=true; $("submit-btn").textContent="سناریو تکمیل شد ✓";
}
function resetCase() {
  state.revealed=0; state.diagnosis=null; state.nextStep=null; state.submitted=false; $("feedback").hidden=true;
  $("submit-btn").textContent="ثبت تصمیم‌ها ←"; renderFindings(); renderOptions(diagnosisEl,clinicalCase.diagnoses,"diagnosis"); renderOptions(nextEl,clinicalCase.nextSteps,"nextStep"); updateProgress(); window.scrollTo({top:0,behavior:"smooth"});
}
$("case-title").textContent=clinicalCase.title; $("patient-name").textContent=clinicalCase.patient.name; $("patient-meta").textContent=clinicalCase.patient.meta; $("presentation").textContent=clinicalCase.presentation;
$("reveal-btn").addEventListener("click",()=>{if(state.revealed<clinicalCase.findings.length)state.revealed++;renderFindings();});
$("submit-btn").addEventListener("click",submitCase); $("reset-btn").addEventListener("click",resetCase); resetCase();