import { db, appId } from "./firebase.js";
import { collection, doc, onSnapshot, query, setDoc, Timestamp, where } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import * as UI from "./ui.js";

let uid=null;
export function init(userId){ uid=userId; setupMeals(); setupWater(); }

function setupMeals(){
  const today=new Date();
  document.getElementById("meal-today-date").textContent=`วันนี้: ${UI.toThaiDate(today)}`;
  const s=new Date(today.setHours(0,0,0,0));
  const e=new Date(today.setHours(23,59,59,999));
  const q=query(collection(db,`artifacts/${appId}/users/${uid}/mealEntries`),where("date",">=",Timestamp.fromDate(s)),where("date","<=",Timestamp.fromDate(e)));
  onSnapshot(q,(snap)=>{
    const meals={}; snap.forEach((d)=>{ const data=d.data(); meals[data.type]={id:d.id,...data}; });
    renderMealList(meals);
  });
}

function renderMealList(meals){
  const el=document.getElementById("meal-list");
  const types=[{key:"breakfast",name:"🌞 มื้อเช้า"},{key:"lunch",name:"☀️ มื้อกลางวัน"},{key:"dinner",name:"🌙 มื้อเย็น"},{key:"snacks",name:"🍪 ของว่าง"}];
  let total=0; el.innerHTML="";
  types.forEach((t)=>{
    const m=meals[t.key]; let h;
    if(m){ total+=m.calories;
      h=`<div class="flex justify-between items-center"><div><p class="font-semibold text-gray-800">${m.name}</p><p class="text-sm text-gray-500">${m.calories} แคลอรี่</p></div><button class="text-xs text-blue-500" data-meal-type="${t.key}" data-meal='${JSON.stringify(m)}'>แก้ไข</button></div>`;
    }else{
      h=`<div class="flex justify-between items-center"><p class="font-semibold text-gray-500">${t.name}</p><button class="btn-primary text-xs px-2 py-1" data-meal-type="${t.key}">+ เพิ่ม</button></div>`;
    }
    el.innerHTML+=`<div class="border-b border-gray-100 pb-3">${h}</div>`;
  });
  document.getElementById("total-calories-display").textContent=`${total.toLocaleString()} / 1,500 Kcal`;
  el.querySelectorAll("button").forEach((b)=>{ const data=b.dataset.meal?JSON.parse(b.dataset.meal):null; b.onclick=()=>showMealModal(b.dataset.mealType,data); });
}

function showMealModal(type,data){
  UI.modal(`
    <div class="modal-backdrop fixed inset-0 flex items-center justify-center p-4">
      <div class="card p-6 w-full max-w-sm">
        <h3 class="font-bold text-lg mb-4">บันทึก${data?"แก้ไข":""}มื้ออาหาร</h3>
        <div class="mb-4"><label class="block text-sm font-medium text-gray-700 mb-1">รายการอาหาร</label><input id="mm-name" type="text" class="input-field" value="${data?.name||""}"></div>
        <div class="mb-4"><label class="block text-sm font-medium text-gray-700 mb-1">แคลอรี่ (ประมาณ)</label><input id="mm-cal" type="number" class="input-field" value="${data?.calories||""}"></div>
        <div class="flex justify-end space-x-2"><button id="mm-cancel" class="btn-secondary">ยกเลิก</button><button id="mm-save" class="btn-primary px-6">บันทึก</button></div>
      </div>
    </div>
  `);
  document.getElementById("mm-cancel").onclick=UI.closeModal;
  document.getElementById("mm-save").onclick=async()=>{
    const name=document.getElementById("mm-name").value;
    const calories=parseInt(document.getElementById("mm-cal").value);
    if(!name||isNaN(calories)) return;
    const id=data?.id||`${new Date().toISOString().split("T")[0]}_${type}`;
    const ref=doc(db,`artifacts/${appId}/users/${uid}/mealEntries`,id);
    await setDoc(ref,{name,calories,type,date:data?.date||Timestamp.now()});
    UI.closeModal();
  };
}

/* Water */
function setupWater(){
  const id=new Date().toISOString().split("T")[0];
  const ref=doc(db,`artifacts/${appId}/users/${uid}/waterEntries`,id);
  onSnapshot(ref,(snap)=>{ const intake=snap.exists()?snap.data().intake:0; renderWater(intake); });
}

function renderWater(intake=0){
  const c=document.getElementById("water-drops-container");
  c.innerHTML="";
  const total=10, filled=Math.round(intake/0.2);
  document.getElementById("water-intake-display").textContent=`${intake.toFixed(1)} / 2.0 ลิตร`;
  for(let i=1;i<=total;i++){
    const drop=document.createElement("div");
    drop.className=`water-drop ${i<=filled?"filled":""}`;
    drop.dataset.amount=(i*0.2).toFixed(1);
    drop.onclick=async()=>{
      const id=new Date().toISOString().split("T")[0];
      const ref=doc(db,`artifacts/${appId}/users/${uid}/waterEntries`,id);
      await setDoc(ref,{ intake:parseFloat(drop.dataset.amount), date:Timestamp.now() });
    };
    c.appendChild(drop);
  }
}
