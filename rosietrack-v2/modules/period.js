import { db, appId } from "./firebase.js";
import { collection, addDoc, onSnapshot, orderBy, query, getDocs, Timestamp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import * as UI from "./ui.js";

let uid=null; let periodDate=new Date();
export function init(userId){
  uid=userId;
  document.getElementById("prev-month-period").onclick=()=>{ periodDate.setMonth(periodDate.getMonth()-1); renderCalendar(); };
  document.getElementById("next-month-period").onclick=()=>{ periodDate.setMonth(periodDate.getMonth()+1); renderCalendar(); };
  document.getElementById("open-period-modal-btn").onclick=showModal;
  onSnapshot(collection(db,`artifacts/${appId}/users/${uid}/periodEntries`),()=>renderCalendar());
}

async function renderCalendar(){
  const cal=document.getElementById("period-calendar");
  const summary=document.getElementById("period-prediction-summary");
  const title=document.getElementById("current-month-period");
  cal.innerHTML=""; title.textContent=periodDate.toLocaleDateString("th-TH",{month:"long",year:"numeric"});

  const q=query(collection(db,`artifacts/${appId}/users/${uid}/periodEntries`),orderBy("startDate","asc"));
  const snap=await getDocs(q);
  const entries=snap.docs.map(d=>({ startDate:d.data().startDate.toDate(), endDate:d.data().endDate.toDate() }));

  let predictedStart=null, predictedEnd=null;
  if(entries.length){
    const oneDay=86400000; let avgCycle=28, avgDur=5;
    if(entries.length>1){ let s=0; for(let i=1;i<entries.length;i++){ s+=Math.round((entries[i].startDate-entries[i-1].startDate)/oneDay);} avgCycle=Math.round(s/(entries.length-1)); }
    let dsum=0; entries.forEach(e=>{ dsum+=Math.round((e.endDate-e.startDate)/oneDay)+1; }); avgDur=Math.round(dsum/entries.length);
    const last=entries[entries.length-1]; predictedStart=new Date(last.startDate); predictedStart.setDate(predictedStart.getDate()+avgCycle); predictedEnd=new Date(predictedStart); predictedEnd.setDate(predictedEnd.getDate()+avgDur-1);
    summary.innerHTML=`คาดการณ์รอบเดือนครั้งถัดไป: <strong class="text-pink-600">${UI.toThaiDate(predictedStart)}</strong> (เฉลี่ย ${avgCycle} วัน)`;
  }else{ summary.textContent="บันทึกข้อมูลรอบเดือนเพื่อเริ่มการคาดการณ์"; }

  const y=periodDate.getFullYear(), m=periodDate.getMonth();
  const first=new Date(y,m,1).getDay(); const days=new Date(y,m+1,0).getDate(); const today=new Date();
  for(let i=0;i<first;i++) cal.insertAdjacentHTML("beforeend","<div></div>");
  for(let d=1; d<=days; d++){
    const cur=new Date(y,m,d); const el=document.createElement("div"); el.className="calendar-day"; el.textContent=d;
    const inPeriod=entries.some(e=>cur>=e.startDate&&cur<=e.endDate);
    if(inPeriod) el.classList.add("period");
    else if(predictedStart&&cur>=predictedStart&&cur<=predictedEnd) el.classList.add("predicted");
    if(cur.toDateString()===today.toDateString()) el.classList.add("today");
    cal.appendChild(el);
  }
}

function showModal(){
  UI.modal(`
    <div class="modal-backdrop fixed inset-0 flex items-center justify-center p-4">
      <div class="card p-6 w-full max-w-sm">
        <h3 class="font-bold text-lg mb-4">บันทึกรอบเดือน</h3>
        <div class="mb-4"><label class="block text-sm font-medium text-gray-700 mb-1">วันเริ่ม</label><input id="p-start" type="date" class="input-field"></div>
        <div class="mb-4"><label class="block text-sm font-medium text-gray-700 mb-1">วันสิ้นสุด</label><input id="p-end" type="date" class="input-field"></div>
        <div class="flex justify-end space-x-2"><button id="p-cancel" class="btn-secondary">ยกเลิก</button><button id="p-save" class="btn-primary px-6">บันทึก</button></div>
      </div>
    </div>
  `);
  document.getElementById("p-cancel").onclick=UI.closeModal;
  document.getElementById("p-save").onclick=async()=>{
    const s=document.getElementById("p-start").value;
    const e=document.getElementById("p-end").value;
    if(!s||!e) return;
    await addDoc(collection(db,`artifacts/${appId}/users/${uid}/periodEntries`),{ startDate:Timestamp.fromDate(new Date(s)), endDate:Timestamp.fromDate(new Date(e)) });
    UI.closeModal();
  };
}
