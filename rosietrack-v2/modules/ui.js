export const els = {
  authScreen: document.getElementById("auth-screen"),
  mainApp: document.getElementById("main-app"),
  modal: document.getElementById("modal-container"),
  authError: document.getElementById("auth-error"),
};

export function initIcons(){ if (window.lucide?.createIcons) window.lucide.createIcons(); }

export function showApp(){ els.authScreen.classList.add("hidden"); els.mainApp.classList.remove("hidden"); initIcons(); }
export function showAuth(){ els.authScreen.classList.remove("hidden"); els.mainApp.classList.add("hidden"); }

export function switchAuthTab(tab){
  const loginTab=document.getElementById("login-tab");
  const registerTab=document.getElementById("register-tab");
  const loginForm=document.getElementById("login-form");
  const registerForm=document.getElementById("register-form");
  showError("");
  if(tab==="login"){
    loginTab.classList.add("tab-active"); loginTab.classList.remove("tab-inactive");
    registerTab.classList.add("tab-inactive"); registerTab.classList.remove("tab-active");
    loginForm.classList.remove("hidden"); registerForm.classList.add("hidden");
  }else{
    registerTab.classList.add("tab-active"); registerTab.classList.remove("tab-inactive");
    loginTab.classList.add("tab-inactive"); loginTab.classList.remove("tab-active");
    registerForm.classList.remove("hidden"); loginForm.classList.add("hidden");
  }
}

export function initNav(){
  document.querySelectorAll(".nav-item").forEach((btn)=>btn.addEventListener("click",()=>switchTab(btn.dataset.tab)));
}

export function switchTab(tabId){
  document.querySelectorAll(".nav-item").forEach((item)=>{
    const on=item.dataset.tab===tabId;
    item.classList.toggle("tab-active",on);
    item.classList.toggle("tab-inactive",!on);
  });
  document.querySelectorAll(".tab-content").forEach((tab)=>tab.classList.toggle("hidden",tab.id!==`${tabId}-tab`));
}

export function showError(msg){ els.authError.textContent=msg||""; els.authError.setAttribute("role","alert"); }

export function toggleBtnLoading(button,isLoading){
  const t=button.querySelector(".btn-text");
  const l=button.querySelector(".btn-loader");
  button.disabled=isLoading;
  if(t&&l){ t.classList.toggle("hidden",isLoading); l.classList.toggle("hidden",!isLoading); }
}

export function modal(html){ els.modal.innerHTML=html; }
export function closeModal(){ els.modal.innerHTML=""; }
export function toThaiDate(date){ return date.toLocaleDateString("th-TH",{year:"numeric",month:"long",day:"numeric"}); }
