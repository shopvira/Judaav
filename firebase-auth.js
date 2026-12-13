import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged, updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import {
  getFirestore, doc, setDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDVumV2lGQVHo8IlfEs3ko0fY1tbijxrn8",
  authDomain: "judaav-f5ff4.firebaseapp.com",
  projectId: "judaav-f5ff4",
  storageBucket: "judaav-f5ff4.firebasestorage.app",
  messagingSenderId: "868427301865",
  appId: "1:868427301865:web:e44037c3ccf1520d0bc178",
  measurementId: "G-GNXB5KZNX9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const style = document.createElement("style");
style.textContent = `
#judaav-auth-layer{display:none;position:fixed;inset:0;z-index:1000;background:#17132688;align-items:center;justify-content:center;padding:16px;font-family:'DM Sans',sans-serif}
#judaav-auth-layer.open{display:flex}
.ja-box{width:min(420px,100%);background:#fff;border-radius:20px;padding:22px;box-shadow:0 20px 70px #17132633}
.ja-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.ja-head strong{font:800 19px Manrope,sans-serif;color:#242337}
.ja-close{border:0;background:#f2eff8;border-radius:50%;width:32px;height:32px;font-size:20px}
.ja-sub{color:#858397;font-size:12px;line-height:1.5;margin:0 0 16px}
.ja-tabs{display:flex;background:#f5f3fa;border-radius:10px;padding:4px;margin:15px 0}
.ja-tabs button{flex:1;border:0;border-radius:8px;padding:10px;background:transparent;color:#777;font-weight:700}
.ja-tabs button.active{background:#fff;color:#7655d9;box-shadow:0 1px 5px #21164412}
.ja-form{display:grid;gap:12px}
.ja-form label{display:grid;gap:6px;font-size:11px;font-weight:700;color:#555}
.ja-form input{width:100%;padding:12px;border:1px solid #e7e4ef;border-radius:9px;font:13px 'DM Sans',sans-serif;outline-color:#7655d9}
.ja-submit{border:0;border-radius:10px;background:#7655d9;color:white;padding:13px;font-weight:800;font-size:13px;margin-top:4px}
.ja-msg{font-size:12px;line-height:1.5;color:#7655d9;min-height:17px;overflow-wrap:anywhere}
.ja-user{font-size:11px;color:#7655d9;margin-left:8px}
`;
document.head.append(style);

const layer = document.createElement("div");
layer.id = "judaav-auth-layer";
layer.innerHTML = `
 <section class="ja-box" role="dialog" aria-modal="true" aria-labelledby="ja-title">
  <div class="ja-head"><strong id="ja-title">Welcome to JUDAAV</strong><button class="ja-close" type="button" aria-label="Close">×</button></div>
  <p class="ja-sub">Connect with people. Share your moments. Be part of JUDAAV.</p>
  <div class="ja-tabs"><button type="button" data-mode="login" class="active">Login</button><button type="button" data-mode="signup">Create account</button></div>
  <form class="ja-form">
   <label class="ja-name" hidden>Full name<input name="name" autocomplete="name" maxlength="60" placeholder="Your full name"></label>
   <label>Email address<input name="email" type="email" autocomplete="email" required placeholder="you@example.com"></label>
   <label>Password<input name="password" type="password" autocomplete="current-password" required minlength="6" placeholder="At least 6 characters"></label>
   <button class="ja-submit" type="submit">Login</button>
   <div class="ja-msg" role="status" aria-live="polite"></div>
  </form>
 </section>`;
document.body.append(layer);

const form = layer.querySelector("form");
const nameField = layer.querySelector(".ja-name");
const submit = layer.querySelector(".ja-submit");
const message = layer.querySelector(".ja-msg");
let mode = "login";

function showAuth(nextMode = "login") {
  mode = nextMode;
  layer.classList.add("open");
  nameField.hidden = mode !== "signup";
  form.elements.name.required = mode === "signup";
  form.elements.password.autocomplete = mode === "signup" ? "new-password" : "current-password";
  submit.textContent = mode === "signup" ? "Create account" : "Login";
  layer.querySelectorAll("[data-mode]").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
  message.textContent = "";
}
function closeAuth(){ layer.classList.remove("open"); }
layer.querySelector(".ja-close").addEventListener("click", closeAuth);
layer.addEventListener("click", e => { if(e.target === layer) closeAuth(); });
layer.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => showAuth(b.dataset.mode)));

const profileButton = document.getElementById("profileBtn");
if (profileButton) profileButton.onclick = () => auth.currentUser ? showSignedInPanel() : showAuth("login");

function showSignedInPanel() {
  const user = auth.currentUser;
  if (!user) return showAuth("login");
  const choice = window.confirm(`Logged in as ${user.displayName || user.email}.\nPress OK to log out, or Cancel to close.`);
  if (choice) signOut(auth).catch(err => alert(friendlyError(err)));
}

function friendlyError(error) {
  const code = error?.code || "";
  const map = {
    "auth/email-already-in-use": "Is email se account pehle se bana hua hai. Login karke dekhein.",
    "auth/invalid-email": "Email address sahi nahi hai.",
    "auth/weak-password": "Password kam se kam 6 characters ka hona chahiye.",
    "auth/invalid-credential": "Email ya password galat hai.",
    "auth/network-request-failed": "Internet connection check karke dobara try karein.",
    "auth/too-many-requests": "Bahut baar koshish hui hai. Thodi der baad try karein.",
    "permission-denied": "Firestore rules abhi set nahi hue hain. Agla setup step karein."
  };
  return map[code] || error?.message || "Kuch dikkat hui. Dobara koshish karein.";
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const displayName = form.elements.name.value.trim();
  submit.disabled = true;
  submit.textContent = mode === "signup" ? "Creating..." : "Logging in...";
  message.textContent = "";
  try {
    let credential;
    if (mode === "signup") {
      credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName });
      await setDoc(doc(db, "users", credential.user.uid), {
        uid: credential.user.uid, name: displayName, email,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp()
      });
    } else {
      credential = await signInWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", credential.user.uid), {
        uid: credential.user.uid, name: credential.user.displayName || "",
        email, lastLoginAt: serverTimestamp()
      }, { merge: true });
    }
    closeAuth();
    message.textContent = "";
    if (profileButton) profileButton.textContent = (credential.user.displayName || email)[0].toUpperCase();
    alert(mode === "signup" ? "JUDAAV account ban gaya! Welcome." : "JUDAAV mein login ho gaya!");
  } catch (error) {
    message.textContent = friendlyError(error);
  } finally {
    submit.disabled = false;
    submit.textContent = mode === "signup" ? "Create account" : "Login";
  }
});

onAuthStateChanged(auth, user => {
  if (profileButton) {
    profileButton.textContent = user ? (user.displayName || user.email || "U")[0].toUpperCase() : "S";
    profileButton.title = user ? `Signed in: ${user.email}` : "Login / Sign up";
  }
});


// JUDAAV Profile Phase: edit name, bio and upload a profile photo.
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-storage.js";
const storage = getStorage(app);

const profileStyle = document.createElement("style");
profileStyle.textContent = `
#ja-profile-layer{display:none;position:fixed;inset:0;z-index:1001;background:#17132688;align-items:center;justify-content:center;padding:16px;font-family:'DM Sans',sans-serif}
#ja-profile-layer.open{display:flex}
.jap-card{width:min(430px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:20px;padding:22px;box-shadow:0 20px 70px #17132633}
.jap-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;color:#242337;font:800 19px Manrope,sans-serif}
.jap-close{border:0;background:#f2eff8;border-radius:50%;width:32px;height:32px;font-size:20px}
.jap-photo-wrap{display:grid;justify-items:center;gap:9px;margin:12px 0 18px}
#jap-photo{width:88px;height:88px;border-radius:50%;object-fit:cover;background:#e9ddff;color:#7655d9;display:grid;place-items:center;font-size:30px;font-weight:800}
.jap-upload{font-size:12px;color:#7655d9;font-weight:700;cursor:pointer}
.jap-form{display:grid;gap:12px}
.jap-form label{display:grid;gap:6px;font-size:11px;font-weight:700;color:#555}
.jap-form input,.jap-form textarea{width:100%;padding:12px;border:1px solid #e7e4ef;border-radius:9px;font:13px 'DM Sans',sans-serif;outline-color:#7655d9}
.jap-form textarea{min-height:85px;resize:vertical}
.jap-save{border:0;border-radius:10px;background:#7655d9;color:white;padding:13px;font-weight:800;font-size:13px}
.jap-status{font-size:12px;line-height:1.5;color:#7655d9;min-height:17px;overflow-wrap:anywhere}
`;
document.head.append(profileStyle);
const profileLayer = document.createElement("div");
profileLayer.id = "ja-profile-layer";
profileLayer.innerHTML = `
 <section class="jap-card" role="dialog" aria-modal="true" aria-labelledby="jap-title">
  <div class="jap-head"><strong id="jap-title">Your JUDAAV profile</strong><button class="jap-close" type="button" aria-label="Close">×</button></div>
  <div class="jap-photo-wrap"><img id="jap-photo" alt="Profile photo"><label class="jap-upload">Change profile photo<input id="jap-file" type="file" accept="image/jpeg,image/png,image/webp" hidden></label></div>
  <form class="jap-form">
   <label>Full name<input id="jap-name" maxlength="60" required placeholder="Your name"></label>
   <label>About you<textarea id="jap-bio" maxlength="160" placeholder="Write a short bio (up to 160 characters)"></textarea></label>
   <button class="jap-save" type="submit">Save profile</button>
   <div class="jap-status" role="status" aria-live="polite"></div>
  </form>
 </section>`;
document.body.append(profileLayer);
const japName = profileLayer.querySelector("#jap-name");
const japBio = profileLayer.querySelector("#jap-bio");
const japPhoto = profileLayer.querySelector("#jap-photo");
const japFile = profileLayer.querySelector("#jap-file");
const japStatus = profileLayer.querySelector(".jap-status");
let selectedProfileFile = null;
let savedPhotoURL = "";

function paintJudaavProfile(user) {
  const name = user.displayName || user.email || "U";
  const initial = name[0].toUpperCase();
  if (user.photoURL) {
    japPhoto.src = user.photoURL;
    japPhoto.style.display = "block";
    if (profileButton) {
      profileButton.textContent = "";
      profileButton.style.backgroundImage = `url("${user.photoURL}")`;
      profileButton.style.backgroundSize = "cover";
      profileButton.style.backgroundPosition = "center";
    }
  } else {
    japPhoto.removeAttribute("src");
    japPhoto.alt = initial;
    japPhoto.style.display = "grid";
    japPhoto.textContent = initial;
    if (profileButton) {
      profileButton.textContent = initial;
      profileButton.style.backgroundImage = "";
    }
  }
  document.querySelectorAll(".welcome .me.big").forEach(el => {
    if (!user.photoURL) el.textContent = initial;
    else { el.textContent = ""; el.style.backgroundImage = `url("${user.photoURL}")`; el.style.backgroundSize = "cover"; }
  });
}

async function openJudaavProfile() {
  const user = auth.currentUser;
  if (!user) return showAuth("login");
  japName.value = user.displayName || "";
  japBio.value = "";
  selectedProfileFile = null;
  japFile.value = "";
  savedPhotoURL = user.photoURL || "";
  japStatus.textContent = "Loading profile…";
  profileLayer.classList.add("open");
  try {
    const snap = await import("https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js");
    const data = await snap.getDoc(snap.doc(db, "users", user.uid));
    if (data.exists()) {
      japBio.value = data.data().bio || "";
      savedPhotoURL = data.data().photoURL || user.photoURL || "";
    }
    japStatus.textContent = "";
  } catch (error) {
    japStatus.textContent = "Profile opened. You can still edit your name; check database rules if saving fails.";
  }
  paintJudaavProfile(user);
  if (savedPhotoURL) japPhoto.src = savedPhotoURL;
}

profileLayer.querySelector(".jap-close").addEventListener("click", () => profileLayer.classList.remove("open"));
profileLayer.addEventListener("click", event => { if (event.target === profileLayer) profileLayer.classList.remove("open"); });
japFile.addEventListener("change", () => {
  const file = japFile.files?.[0];
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    japFile.value = "";
    japStatus.textContent = "Please choose a JPG, PNG or WebP image.";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    japFile.value = "";
    japStatus.textContent = "Photo must be 5 MB or smaller.";
    return;
  }
  selectedProfileFile = file;
  japPhoto.src = URL.createObjectURL(file);
  japStatus.textContent = "Photo selected. Save profile to upload it.";
});

profileLayer.querySelector("form").addEventListener("submit", async event => {
  event.preventDefault();
  const user = auth.currentUser;
  if (!user) return showAuth("login");
  const displayName = japName.value.trim();
  const bio = japBio.value.trim();
  if (!displayName) { japStatus.textContent = "Please enter your name."; return; }
  const saveButton = profileLayer.querySelector(".jap-save");
  saveButton.disabled = true;
  saveButton.textContent = "Saving…";
  japStatus.textContent = "";
  try {
    let photoURL = savedPhotoURL;
    if (selectedProfileFile) {
      const destination = storageRef(storage, `profilePhotos/${user.uid}/avatar-${Date.now()}`);
      const uploaded = await uploadBytes(destination, selectedProfileFile, { contentType: selectedProfileFile.type });
      photoURL = await getDownloadURL(uploaded.ref);
    }
    await updateProfile(user, { displayName, photoURL });
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid, name: displayName, email: user.email || "",
      bio, photoURL: photoURL || "", updatedAt: serverTimestamp()
    }, { merge: true });
    savedPhotoURL = photoURL || "";
    selectedProfileFile = null;
    paintJudaavProfile(user);
    profileLayer.classList.remove("open");
    alert("JUDAAV profile updated successfully!");
  } catch (error) {
    japStatus.textContent = friendlyError(error);
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "Save profile";
  }
});

profileButton?.addEventListener("click", event => {
  event.stopImmediatePropagation();
  if (auth.currentUser) openJudaavProfile();
  else showAuth("login");
}, true);
onAuthStateChanged(auth, user => { if (user) paintJudaavProfile(user); });
