import { db, appId } from "./firebase.js";
import { collection, doc, getDoc, onSnapshot, orderBy, query, Timestamp, where, setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import * as UI from "./ui.js";

let uid=null, unsub=null, chart=null;
export function init(userId){ uid=userId; setup(); }

function setup(){
  const thirty=new Date(); thirty.setDate(thirty.getDate()-30);
  const q=query(collection(db,`artifacts/${appId}/users/${uid}/weightEntries`),where("date",">=",Timestamp.fromDate(thirty)),orderBy("date","asc"));
  if(unsub) unsub();
  unsub=onSnapshot(q, async (snap)=>{
    const entries=snap.docs.map(d=>d.data());
    const latest=entries.length?entries[entries.length-1].weight:null;
    const pref=doc(db,`artifacts/${appId}/users/${uid}/profile`,"info");
    const pdata=(await getDoc(pref)).data()||{};
    renderProgress(pdata.startWeight,pdata.goalWeight,latest);
    renderChart(entries);
  });
  document.getElementById("open-weight-modal-btn").onclick=showModal;
}

function renderProgress(start,goal,current){
  const cw=document.getElementById("current-weight-display");
  const gw=document.getElementById("goal-weight-display");
  const diffEl=document.getElementById("weight-diff-display");
  const pctEl=document.getElementById("progress-percent-display");
  const bar=document.getElementById("progress-fill-bar");
  cw.textContent=current?`${current.toFixed(1)} kg`:"-- kg";
  gw.textContent=goal?`${goal.toFixed(1)} kg`:"-- kg";
  diffEl.textContent=current&&goal?`${(current-goal).toFixed(1)} kg`:"-- kg";
  if(start&&goal&&current){
    const total=start-goal, done=start-current;
    const p=total>0?Math.max(0,Math.min(100,(done/total)*100)):0;
    pctEl.textContent=`${p.toFixed(0)}%`; bar.style.width=`${p}%";
  }else{ pctEl.textContent="0%"; bar.style.width="0%"; }
}

function renderChart(entries){
  const ctx=document.getElementById("weight-chart").getContext("2d");
  const labels=entries.map(e=>e.date.toDate());
  const data=entries.map(e=>e.weight);
  if(chart) chart.destroy();
  chart=new window.Chart(ctx,{type:"line",data:{labels,datasets:[{label:"น้ำหนัก (kg)",data,borderColor:"#ff8fab",backgroundColor:"rgba(255,143,171,0.1)",fill:true,tension:0.4,pointBackgroundColor:"#ff8fab",pointRadius:data.length<15?4:0}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{type:"time",time:{unit:"day",tooltipFormat:"dd MMM yy"},grid:{display:false}},y:{beginAtZero:false}}}});
}

function showModal(){
  UI.modal(`
    <div class="modal-backdrop fixed inset-0 flex items-center justify-center p-4">
      <div class="card p-6 w-full max-w-sm">
        <h3 class="font-bold text-lg mb-4">บันทึกน้ำหนัก</h3>
        <div class="mb-4"><label class="block text-sm font-medium text-gray-700 mb-1">วันที่</label><input id="m-date" type="date" class="input-field"></div>
        <div class="mb-4"><label class="block text-sm font-medium text-gray-700 mb-1">น้ำหนัก (kg)</label><input id="m-weight" type="number" step="0.1" class="input-field" placeholder="55.5"></div>
        <div class="flex justify-end space-x-2"><button id="m-cancel" class="btn-secondary">ยกเลิก</button><button id="m-save" class="btn-primary px-6">บันทึก</button></div>
      </div>
    </div>
  `);
  document.getElementById("m-date").valueAsDate=new Date();
  document.getElementById("m-cancel").onclick=UI.closeModal;
  document.getElementById("m-save").onclick=async()=>{
    const w=parseFloat(document.getElementById("m-weight").value);
    const d=document.getElementById("m-date").value;
    if(!w||w<=0||!d){ alert("กรุณากรอกข้อมูลให้ครบถ้วน"); return; }
    const date=new Date(`${d}T00:00:00`); const id=date.toISOString().split("T")[0];
    const ref=doc(db,`artifacts/${appId}/users/${uid}/weightEntries`,id);
    await setDoc(ref,{weight:w,date:Timestamp.fromDate(date)});
    const pref=doc(db,`artifacts/${appId}/users/${uid}/profile`,"info");
    const ps=await getDoc(pref); if(!ps.exists()||!ps.data().startWeight){ await setDoc(pref,{startWeight:w},{merge:true}); }
    UI.closeModal();
  };
}
