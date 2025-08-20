import * as UI from "./modules/ui.js";
import * as Firebase from "./modules/firebase.js";
import * as Auth from "./modules/auth.js";
import * as Profile from "./modules/profile.js";
import * as Weight from "./modules/weight.js";
import * as Meals from "./modules/meals.js";
import * as Period from "./modules/period.js";

window.firebaseUser = null;

UI.initIcons();
UI.initNav();
Auth.initAuthUI();

Auth.observeUser((user) => {
  if (user) {
    window.firebaseUser = user;
    UI.showApp();
    Profile.init(user.uid);
    Weight.init(user.uid);
    Meals.init(user.uid);
    Period.init(user.uid);
    UI.switchTab("weight-tracker");
  } else {
    window.firebaseUser = null;
    UI.showAuth();
    UI.switchAuthTab("login");
  }
});
