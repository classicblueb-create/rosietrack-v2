import { auth, db, appId } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import * as UI from "./ui.js";

export function initAuthUI(){
  document.getElementById("login-tab").addEventListener("click",()=>UI.switchAuthTab("login"));
  document.getElementById("register-tab").addEventListener("click",()=>UI.switchAuthTab("register"));
  document.getElementById("register-btn").addEventListener("click",onRegister);
  document.getElementById("login-btn").addEventListener("click",onLogin);
  document.getElementById("logout-btn").addEventListener("click",()=>signOut(auth));
}

function mapAuthError(e){
  const m={
    "auth/operation-not-allowed":"โปรดเปิด Email/Password ใน Firebase Console",
    "auth/email-already-in-use":"อีเมลนี้มีผู้ใช้งานแล้ว",
    "auth/weak-password":"รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร",
    "auth/invalid-email":"รูปแบบอีเมลไม่ถูกต้อง",
    "auth/user-not-found":"ไม่พบบัญชีผู้ใช้",
    "auth/wrong-password":"รหัสผ่านไม่ถูกต้อง",
    "auth/invalid-credential":"อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  };
  return m[e.code] || "เกิดข้อผิดพลาดในการยืนยันตัวตน";
}

async function onRegister(e){
  const name=document.getElementById("register-name").value;
  const email=document.getElementById("register-email").value;
  const password=document.getElementById("register-password").value;
  const btn=e.currentTarget;
  if(!name||!email||!password){ UI.showError("กรุณากรอกข้อมูลให้ครบทุกช่อง"); return; }
  UI.showError(""); UI.toggleBtnLoading(btn,true);
  try{
    const { user } = await createUserWithEmailAndPassword(auth,email,password);
    const profileRef=doc(db,`artifacts/${appId}/users/${user.uid}/profile`,"info");
    await setDoc(profileRef,{ name,email });
  }catch(err){ UI.showError(mapAuthError(err)); }
  finally{ UI.toggleBtnLoading(btn,false); }
}

async function onLogin(e){
  const email=document.getElementById("login-email").value;
  const password=document.getElementById("login-password").value;
  const btn=e.currentTarget;
  if(!email||!password){ UI.showError("กรุณากรอกอีเมลและรหัสผ่าน"); return; }
  UI.showError(""); UI.toggleBtnLoading(btn,true);
  try{ await signInWithEmailAndPassword(auth,email,password); }
  catch(err){ UI.showError(mapAuthError(err)); }
  finally{ UI.toggleBtnLoading(btn,false); }
}

export function observeUser(cb){ onAuthStateChanged(auth,(u)=>cb(u)); }
