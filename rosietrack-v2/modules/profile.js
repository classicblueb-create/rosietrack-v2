import { db, appId } from "./firebase.js";
import { doc, getDoc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import * as UI from "./ui.js";

let unsub=null; let uid=null;
export function init(userId){
  uid=userId;
  const ref=doc(db,`artifacts/${appId}/users/${uid}/profile`,"info");
  if(unsub) unsub();
  unsub=onSnapshot(ref,(snap)=>{ render(snap.exists()?snap.data():{}); });
  document.getElementById("open-profile-modal-btn").onclick=async()=>{
    const snap=await getDoc(ref); showModal(snap.exists()?snap.data():{});
  };
}

function render(data){
  const name=data.name||"ผู้ใช้";
  const initial=name.charAt(0).toUpperCase();
  document.getElementById("profile-avatar").innerHTML=`<span class="text-xl">${initial}</span>`;
  document.getElementById("profile-avatar-large").innerHTML=`<span class="text-3xl">${initial}</span>`;
  document.getElementById("profile-name-display").textContent=name;
  document.getElementById("profile-email-display").textContent=(window.firebaseUser&&window.firebaseUser.email)||"--";
  const g=document.getElementById("profile-details-grid");
  g.innerHTML=`
    <div><p class="text-gray-500">อายุ</p><p class="font-bold">${data.age||"--"} ปี</p></div>
    <div><p class="text-gray-500">ส่วนสูง</p><p class="font-bold">${data.height||"--"} ซม.</p></div>
    <div><p class="text-gray-500">น้ำหนักเริ่มต้น</p><p class="font-bold">${data.startWeight||"--"} กก.</p></div>
    <div><p class="text-gray-500">เป้าหมาย</p><p class="font-bold">${data.goalWeight||"--"} กก.</p></div>
  `;
}

function showModal(data){
  UI.modal(`
    <div class="modal-backdrop fixed inset-0 flex items-center justify-center p-4">
      <div class="card p-6 w-full max-w-sm">
        <h3 class="font-bold text-lg mb-4">แก้ไขข้อมูลส่วนตัว</h3>
        <div class="space-y-4">
          <div><label class="text-sm">ชื่อ</label><input id="m-name" type="text" class="input-field" value="${data.name||""}"></div>
          <div><label class="text-sm">อายุ</label><input id="m-age" type="number" class="input-field" value="${data.age||""}"></div>
          <div><label class="text-sm">ส่วนสูง (ซม.)</label><input id="m-height" type="number" class="input-field" value="${data.height||""}"></div>
          <div><label class="text-sm">น้ำหนักเป้าหมาย (กก.)</label><input id="m-goal" type="number" step="0.1" class="input-field" value="${data.goalWeight||""}"></div>
        </div>
        <div class="flex justify-end space-x-2 mt-6">
          <button id="m-cancel" class="btn-secondary">ยกเลิก</button>
          <button id="m-save" class="btn-primary px-6">บันทึก</button>
        </div>
      </div>
    </div>
  `);
  document.getElementById("m-cancel").onclick=UI.closeModal;
  document.getElementById("m-save").onclick=async()=>{
    const ref=doc(db,`artifacts/${appId}/users/${uid}/profile`,"info");
    const payload={
      name:document.getElementById("m-name").value||"ผู้ใช้",
      age:parseInt(document.getElementById("m-age").value)||null,
      height:parseInt(document.getElementById("m-height").value)||null,
      goalWeight:parseFloat(document.getElementById("m-goal").value)||null,
    };
    await setDoc(ref,payload,{ merge:true });
    UI.closeModal();
  };
}
