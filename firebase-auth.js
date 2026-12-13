import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import {
  getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged, updateProfile
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import {
  getFirestore, doc, setDoc, serverTimestamp, collection, getDocs, query, where, limit, updateDoc, getDoc, onSnapshot, orderBy, addDoc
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
.logout-top{border:0;border-radius:9px;background:#fff0f2;color:#b43c55;padding:9px 12px;font:700 12px 'DM Sans',sans-serif;cursor:pointer}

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
      await setDoc(doc(db, "publicProfiles", credential.user.uid), { uid: credential.user.uid, name: displayName, bio: "", photoURL: "", updatedAt: serverTimestamp() });
    } else {
      credential = await signInWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", credential.user.uid), {
        uid: credential.user.uid, name: credential.user.displayName || "",
        email, lastLoginAt: serverTimestamp()
      }, { merge: true });
      await setDoc(doc(db, "publicProfiles", credential.user.uid), { uid: credential.user.uid, name: credential.user.displayName || "", photoURL: credential.user.photoURL || "", updatedAt: serverTimestamp() }, { merge: true });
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

const logoutTop = document.getElementById("logoutTop");
logoutTop?.addEventListener("click", async () => {
  logoutTop.disabled = true;
  logoutTop.textContent = "Logging out…";
  try {
    await signOut(auth);
    profileLayer.classList.remove("open");
    friendsLayer.classList.remove("open");
    showAuth("login");
  } catch (error) {
    alert(friendlyError(error));
  } finally {
    logoutTop.disabled = false;
    logoutTop.textContent = "Logout";
  }
});

onAuthStateChanged(auth, user => {
  if (logoutTop) logoutTop.hidden = !user;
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
.jap-logout{width:100%;border:1px solid #eee8f6;border-radius:10px;background:#fff;color:#b43c55;padding:12px;font-weight:800;font-size:13px}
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
   <button class="jap-logout" id="jap-logout" type="button">Sign out</button>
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
profileLayer.querySelector("#jap-logout").addEventListener("click", async () => {
  const logoutButton = profileLayer.querySelector("#jap-logout");
  logoutButton.disabled = true;
  logoutButton.textContent = "Signing out…";
  japStatus.textContent = "";
  try {
    await signOut(auth);
    profileLayer.classList.remove("open");
    showAuth("login");
  } catch (error) {
    japStatus.textContent = friendlyError(error);
  } finally {
    logoutButton.disabled = false;
    logoutButton.textContent = "Sign out";
  }
});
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
    await setDoc(doc(db, "publicProfiles", user.uid), { uid: user.uid, name: displayName, bio, photoURL: photoURL || "", updatedAt: serverTimestamp() }, { merge: true });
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


// JUDAAV Friends Phase: public profile directory, requests and accepted friends.
const friendsStyle = document.createElement("style");
friendsStyle.textContent = `
#ja-friends-layer{display:none;position:fixed;inset:0;z-index:1002;background:#17132688;align-items:center;justify-content:center;padding:14px;font-family:'DM Sans',sans-serif}
#ja-friends-layer.open{display:flex}
.jaf-card{width:min(650px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:20px;padding:20px;box-shadow:0 20px 70px #17132633}
.jaf-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;color:#242337;font:800 19px Manrope,sans-serif}
.jaf-close{border:0;background:#f2eff8;border-radius:50%;width:34px;height:34px;font-size:20px}
.jaf-tabs{display:flex;gap:7px;overflow:auto;margin:12px 0}
.jaf-tabs button{border:0;border-radius:9px;padding:10px 13px;background:#f4f1fa;color:#65558b;font-weight:700;white-space:nowrap}
.jaf-tabs button.active{background:#7655d9;color:#fff}
.jaf-search{width:100%;padding:12px;border:1px solid #e7e4ef;border-radius:10px;margin:0 0 12px;font:14px 'DM Sans',sans-serif}
.jaf-list{display:grid;gap:9px}
.jaf-person{display:flex;align-items:center;gap:11px;padding:10px;border:1px solid #f0edf5;border-radius:12px}
.jaf-avatar{width:42px;height:42px;flex:0 0 42px;border-radius:50%;display:grid;place-items:center;background:#e9ddff;color:#7655d9;font-weight:800;overflow:hidden}
.jaf-avatar img{width:100%;height:100%;object-fit:cover}
.jaf-info{min-width:0;flex:1}
.jaf-info b{display:block;font-size:13px;color:#29263a}
.jaf-info small{display:block;color:#888397;font-size:11px;margin-top:3px}
.jaf-action{border:0;border-radius:8px;padding:9px 11px;background:#7655d9;color:white;font-weight:700;font-size:11px}
.jaf-action.secondary{background:#f1eef7;color:#65558b}
.jaf-note{font-size:12px;color:#817b91;padding:14px;text-align:center}
`;
document.head.append(friendsStyle);
const friendsLayer = document.createElement("div");
friendsLayer.id = "ja-friends-layer";
friendsLayer.innerHTML = `
 <section class="jaf-card" role="dialog" aria-modal="true" aria-labelledby="jaf-title">
  <div class="jaf-head"><strong id="jaf-title">JUDAAV Friends</strong><button class="jaf-close" type="button" aria-label="Close">×</button></div>
  <div class="jaf-tabs">
   <button type="button" data-friends-tab="people" class="active">Find people</button>
   <button type="button" data-friends-tab="requests">Requests <span id="jaf-request-count"></span></button>
   <button type="button" data-friends-tab="friends">My friends</button>
  </div>
  <input class="jaf-search" id="jaf-search" placeholder="Search people by name…" aria-label="Search people">
  <div class="jaf-list" id="jaf-list"><div class="jaf-note">Loading…</div></div>
 </section>`;
document.body.append(friendsLayer);
const friendsList = friendsLayer.querySelector("#jaf-list");
const friendsSearch = friendsLayer.querySelector("#jaf-search");
let friendsTab = "people";
let cachedPeople = [];
let cachedRequests = [];
let cachedFriends = [];

function friendAvatar(person) {
  const el = document.createElement("span");
  el.className = "jaf-avatar";
  if (person.photoURL) {
    const img = document.createElement("img");
    img.src = person.photoURL; img.alt = ""; el.append(img);
  } else el.textContent = (person.name || "U").trim().charAt(0).toUpperCase();
  return el;
}
function friendRow(person, actionText, actionFn, secondary = false) {
  const row = document.createElement("div"); row.className = "jaf-person";
  row.append(friendAvatar(person));
  const info = document.createElement("span"); info.className = "jaf-info";
  const name = document.createElement("b"); name.textContent = person.name || "JUDAAV member";
  const bio = document.createElement("small"); bio.textContent = person.bio || "JUDAAV member";
  info.append(name,bio); row.append(info);
  if (actionText) {
    const button = document.createElement("button"); button.className = "jaf-action" + (secondary ? " secondary" : "");
    button.type = "button"; button.textContent = actionText; button.addEventListener("click", actionFn); row.append(button);
  }
  return row;
}
function renderFriendsList() {
  friendsList.replaceChildren();
  const term = friendsSearch.value.trim().toLowerCase();
  let items = [];
  if (friendsTab === "people") {
    items = cachedPeople.filter(p => (p.name || "").toLowerCase().includes(term));
    items.forEach(person => {
      const request = cachedRequests.find(r => r.toUid === person.uid && r.fromUid === auth.currentUser?.uid);
      const outgoing = person.requestSent;
      friendsList.append(friendRow(person, outgoing ? "Sent" : "Add friend", () => sendJudaavFriendRequest(person), !!outgoing));
    });
  } else if (friendsTab === "requests") {
    items = cachedRequests.filter(r => r.status === "pending");
    items.forEach(request => friendsList.append(friendRow(request, "Accept", () => acceptJudaavFriendRequest(request), false)));
    if (!items.length) friendsList.append(Object.assign(document.createElement("div"), {className:"jaf-note",textContent:"No new friend requests."}));
  } else {
    items = cachedFriends.filter(p => (p.name || "").toLowerCase().includes(term));
    items.forEach(person => friendsList.append(friendRow(person, "Friends ✓", null, true)));
    if (!items.length) friendsList.append(Object.assign(document.createElement("div"), {className:"jaf-note",textContent:"You have not added friends yet."}));
  }
  if (friendsTab === "people" && !items.length) friendsList.append(Object.assign(document.createElement("div"), {className:"jaf-note",textContent:"No matching members found."}));
  friendsLayer.querySelector("#jaf-request-count").textContent = cachedRequests.filter(r => r.status === "pending").length ? "(" + cachedRequests.filter(r => r.status === "pending").length + ")" : "";
}
async function loadJudaavFriends() {
  const user = auth.currentUser;
  if (!user) { showAuth("login"); return; }
  friendsList.innerHTML = '<div class="jaf-note">Loading JUDAAV members…</div>';
  try {
    const [peopleSnap, requestsSnap, friendsSnap] = await Promise.all([
      getDocs(query(collection(db, "publicProfiles"), limit(60))),
      getDocs(query(collection(db, "friendRequests"), where("toUid", "==", user.uid))),
      getDocs(collection(db, "users", user.uid, "friends"))
    ]);
    cachedPeople = peopleSnap.docs.map(d => d.data()).filter(p => p.uid !== user.uid);
    cachedRequests = requestsSnap.docs.map(d => ({id:d.id,...d.data()})).filter(r => r.status === "pending");
    cachedFriends = friendsSnap.docs.map(d => d.data());
    const friendIds = new Set(cachedFriends.map(p => p.uid));
    const outgoingSnap = await getDocs(query(collection(db, "friendRequests"), where("fromUid", "==", user.uid)));
    const outgoing = new Set(outgoingSnap.docs.filter(d => d.data().status === "pending").map(d => d.data().toUid));
    cachedPeople = cachedPeople.map(p => ({...p, requestSent: outgoing.has(p.uid), alreadyFriend: friendIds.has(p.uid)}))
      .filter(p => !p.alreadyFriend);
    renderFriendsList();
  } catch (error) {
    friendsList.innerHTML = "";
    const note = document.createElement("div"); note.className = "jaf-note";
    note.textContent = error.code === "permission-denied"
      ? "Firestore rules update karna hoga. Main aapko safe rules dunga."
      : friendlyError(error);
    friendsList.append(note);
  }
}
async function sendJudaavFriendRequest(person) {
  const user = auth.currentUser;
  if (!user) return showAuth("login");
  const requestId = user.uid + "_" + person.uid;
  try {
    await setDoc(doc(db, "friendRequests", requestId), {
      fromUid: user.uid, fromName: user.displayName || "JUDAAV member",
      toUid: person.uid, toName: person.name || "JUDAAV member",
      status: "pending", createdAt: serverTimestamp()
    });
    person.requestSent = true;
    renderFriendsList();
  } catch (error) { alert(friendlyError(error)); }
}
async function acceptJudaavFriendRequest(request) {
  const user = auth.currentUser;
  if (!user) return showAuth("login");
  try {
    await updateDoc(doc(db, "friendRequests", request.id), {status:"accepted", acceptedAt:serverTimestamp()});
    await setDoc(doc(db, "users", user.uid, "friends", request.fromUid), {
      uid: request.fromUid, name: request.fromName || "JUDAAV member", addedAt: serverTimestamp()
    });
    await setDoc(doc(db, "users", request.fromUid, "friends", user.uid), {
      uid: user.uid, name: user.displayName || "JUDAAV member", addedAt: serverTimestamp()
    });
    await loadJudaavFriends();
  } catch (error) { alert(friendlyError(error)); }
}
friendsLayer.querySelectorAll("[data-friends-tab]").forEach(button => button.addEventListener("click", () => {
  friendsTab = button.dataset.friendsTab;
  friendsLayer.querySelectorAll("[data-friends-tab]").forEach(b => b.classList.toggle("active", b === button));
  friendsSearch.hidden = friendsTab !== "people" && friendsTab !== "friends";
  renderFriendsList();
}));
friendsSearch.addEventListener("input", renderFriendsList);
friendsLayer.querySelector(".jaf-close").addEventListener("click", () => friendsLayer.classList.remove("open"));
friendsLayer.addEventListener("click", e => { if (e.target === friendsLayer) friendsLayer.classList.remove("open"); });
async function openJudaavFriends() {
  if (!auth.currentUser) return showAuth("login");
  friendsTab = "people";
  friendsSearch.value = ""; friendsSearch.hidden = false;
  friendsLayer.querySelectorAll("[data-friends-tab]").forEach(b => b.classList.toggle("active", b.dataset.friendsTab === "people"));
  friendsLayer.classList.add("open");
  await loadJudaavFriends();
}
document.querySelectorAll('a[href="#friends"]').forEach(link => link.addEventListener("click", event => {
  event.preventDefault(); openJudaavFriends();
}));
document.querySelectorAll(".addfriend").forEach(button => button.addEventListener("click", event => {
  event.preventDefault(); openJudaavFriends();
}));


// JUDAAV Chat Phase: real-time one-to-one messaging between accepted friends.
const chatStyle = document.createElement("style");
chatStyle.textContent = `
#ja-chat-layer{display:none;position:fixed;inset:0;z-index:1005;background:#17132688;align-items:center;justify-content:center;padding:12px;font-family:'DM Sans',sans-serif}
#ja-chat-layer.open{display:flex}
.jac-card{width:min(760px,100%);height:min(700px,92vh);background:#fff;border-radius:18px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 70px #17132633}
.jac-head{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid #eeeaf4}
.jac-head strong{font:800 17px Manrope,sans-serif;color:#29263a;flex:1}
.jac-head button,.jac-back{border:0;background:#f3f0f8;border-radius:9px;padding:8px 11px;color:#66548e;font-weight:700}
.jac-body{display:flex;min-height:0;flex:1}
.jac-inbox{width:280px;max-width:42%;border-right:1px solid #eeeaf4;overflow:auto;padding:10px}
.jac-inbox-title{font-size:11px;color:#918a9e;font-weight:800;padding:7px}
.jac-thread{display:flex;align-items:center;gap:10px;width:100%;border:0;background:#fff;padding:11px 8px;border-radius:11px;text-align:left}
.jac-thread.active,.jac-thread:hover{background:#f5f1ff}
.jac-avatar{width:40px;height:40px;flex:0 0 40px;border-radius:50%;display:grid;place-items:center;background:#e9ddff;color:#7655d9;font-weight:800;overflow:hidden}
.jac-avatar img{width:100%;height:100%;object-fit:cover}
.jac-thread-info{min-width:0;flex:1}
.jac-thread-info b,.jac-thread-info small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.jac-thread-info b{font-size:12px;color:#29263a}
.jac-thread-info small{font-size:10px;color:#898397;margin-top:4px}
.jac-conversation{display:flex;flex-direction:column;min-width:0;flex:1}
.jac-conv-head{padding:12px 15px;border-bottom:1px solid #f0edf5;font-weight:800;font-size:13px;color:#29263a}
.jac-messages{flex:1;overflow:auto;padding:15px;display:flex;flex-direction:column;gap:9px;background:#fbfaff}
.jac-empty{margin:auto;text-align:center;color:#938da0;font-size:12px;line-height:1.7;padding:20px}
.jac-bubble{max-width:min(78%,440px);padding:10px 12px;border-radius:14px;background:#fff;border:1px solid #eeeaf4;color:#393548;font-size:12px;line-height:1.5;overflow-wrap:anywhere;align-self:flex-start}
.jac-bubble.mine{align-self:flex-end;background:#7655d9;border-color:#7655d9;color:#fff;border-bottom-right-radius:4px}
.jac-bubble small{display:block;font-size:9px;opacity:.7;margin-top:4px;text-align:right}
.jac-compose{display:flex;gap:8px;padding:12px;border-top:1px solid #eeeaf4;background:#fff}
.jac-compose input{flex:1;min-width:0;border:1px solid #e8e3f1;border-radius:22px;padding:11px 14px;font:12px 'DM Sans',sans-serif;outline-color:#7655d9}
.jac-compose button{border:0;border-radius:22px;padding:0 18px;background:#7655d9;color:white;font-weight:800}
.jac-compose button:disabled{opacity:.5}
.jac-status{font-size:10px;color:#8d869a;padding:5px 14px;min-height:18px}
@media(max-width:560px){.jac-card{height:94vh}.jac-inbox{width:112px;max-width:36%;padding:5px}.jac-thread{display:block;padding:9px 4px;text-align:center}.jac-avatar{margin:auto}.jac-thread-info b{font-size:10px;margin-top:5px}.jac-thread-info small{display:none}.jac-head{padding:11px}.jac-head strong{font-size:15px}}
`;
document.head.append(chatStyle);

const chatLayer = document.createElement("div");
chatLayer.id = "ja-chat-layer";
chatLayer.innerHTML = `
 <section class="jac-card" role="dialog" aria-modal="true" aria-labelledby="jac-title">
  <div class="jac-head"><strong id="jac-title">JUDAAV Messages</strong><button type="button" id="jac-close">Close ×</button></div>
  <div class="jac-body">
   <aside class="jac-inbox"><div class="jac-inbox-title">YOUR CHATS</div><div id="jac-threads"><div class="jac-empty">Loading chats…</div></div></aside>
   <section class="jac-conversation">
    <div class="jac-conv-head" id="jac-peer">Select a friend</div>
    <div class="jac-messages" id="jac-messages"><div class="jac-empty">Choose a friend to start chatting.<br>Only accepted friends can message each other.</div></div>
    <div class="jac-status" id="jac-status" role="status" aria-live="polite"></div>
    <form class="jac-compose" id="jac-form"><input id="jac-input" maxlength="2000" autocomplete="off" placeholder="Write a message…" aria-label="Write a message" disabled><button id="jac-send" type="submit" disabled>Send</button></form>
   </section>
  </div>
 </section>`;
document.body.append(chatLayer);
const chatThreadsEl = chatLayer.querySelector("#jac-threads");
const chatMessagesEl = chatLayer.querySelector("#jac-messages");
const chatPeerEl = chatLayer.querySelector("#jac-peer");
const chatStatusEl = chatLayer.querySelector("#jac-status");
const chatInput = chatLayer.querySelector("#jac-input");
const chatSend = chatLayer.querySelector("#jac-send");
let chatFriends = [];
let activeChatId = null;
let activeChatUnsubscribe = null;
let inboxUnsubscribe = null;

function makeJudaavChatId(uidA, uidB) {
  return [uidA, uidB].sort().join("__");
}
function chatAvatar(person) {
  const el = document.createElement("span");
  el.className = "jac-avatar";
  if (person.photoURL) {
    const img = document.createElement("img");
    img.src = person.photoURL; img.alt = ""; el.append(img);
  } else el.textContent = (person.name || "U").trim().charAt(0).toUpperCase();
  return el;
}
function renderChatThreads(chats = []) {
  chatThreadsEl.replaceChildren();
  if (!chats.length) {
    const empty = document.createElement("div");
    empty.className = "jac-empty";
    empty.textContent = "No chats yet. Open My Friends and tap Chat to start a conversation.";
    chatThreadsEl.append(empty);
    return;
  }
  chats.forEach(chat => {
    const peer = chatFriends.find(f => f.uid === chat.peerUid) || {uid:chat.peerUid,name:chat.peerName || "JUDAAV friend"};
    const button = document.createElement("button");
    button.type = "button"; button.className = "jac-thread" + (chat.id === activeChatId ? " active" : "");
    button.append(chatAvatar(peer));
    const info = document.createElement("span"); info.className = "jac-thread-info";
    const name = document.createElement("b"); name.textContent = peer.name;
    const preview = document.createElement("small"); preview.textContent = chat.lastMessage || "Start a conversation";
    info.append(name,preview); button.append(info);
    button.addEventListener("click", () => openJudaavChatWith(peer));
    chatThreadsEl.append(button);
  });
}
function stopActiveChatListener() {
  if (activeChatUnsubscribe) activeChatUnsubscribe();
  activeChatUnsubscribe = null;
}
function openJudaavChatWith(friend) {
  const user = auth.currentUser;
  if (!user) return showAuth("login");
  if (!friend?.uid || friend.uid === user.uid) return;
  activeChatId = makeJudaavChatId(user.uid, friend.uid);
  chatPeerEl.textContent = friend.name || "JUDAAV friend";
  chatMessagesEl.replaceChildren();
  chatMessagesEl.append(Object.assign(document.createElement("div"),{className:"jac-empty",textContent:"Loading conversation…"}));
  chatInput.disabled = false; chatSend.disabled = false; chatStatusEl.textContent = "";
  renderChatThreads();
  stopActiveChatListener();
  const chatRef = doc(db,"chats",activeChatId);
  activeChatUnsubscribe = onSnapshot(chatRef, async snapshot => {
    try {
      if (!snapshot.exists()) {
        await setDoc(chatRef,{
          participants:[user.uid,friend.uid],
          participantNames:{[user.uid]:user.displayName || user.email || "JUDAAV member",[friend.uid]:friend.name || "JUDAAV friend"},
          lastMessage:"", lastSenderId:"", updatedAt:serverTimestamp(),
          createdAt:serverTimestamp()
        });
        return;
      }
      const data = snapshot.data();
      if (!Array.isArray(data.participants) || !data.participants.includes(user.uid) || !data.participants.includes(friend.uid)) {
        chatStatusEl.textContent = "This conversation is not available.";
        chatInput.disabled = true; chatSend.disabled = true; return;
      }
      const messagesQuery = query(collection(db,"chats",activeChatId,"messages"),orderBy("createdAt","asc"),limit(150));
      if (window.__judaavMessagesUnsub) window.__judaavMessagesUnsub();
      window.__judaavMessagesUnsub = onSnapshot(messagesQuery, messageSnap => {
        chatMessagesEl.replaceChildren();
        if (messageSnap.empty) {
          chatMessagesEl.append(Object.assign(document.createElement("div"),{className:"jac-empty",textContent:"Say hello 👋 Send your first message."}));
        }
        messageSnap.docs.forEach(messageDoc => {
          const msg = messageDoc.data();
          const bubble = document.createElement("div");
          bubble.className = "jac-bubble" + (msg.senderId === user.uid ? " mine" : "");
          const content = document.createElement("span"); content.textContent = msg.text || "";
          const time = document.createElement("small");
          time.textContent = msg.createdAt?.toDate ? msg.createdAt.toDate().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}) : "Sending…";
          bubble.append(content,time); chatMessagesEl.append(bubble);
        });
        chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
      }, error => { chatStatusEl.textContent = friendlyError(error); });
    } catch(error) {
      chatStatusEl.textContent = friendlyError(error);
      chatInput.disabled = true; chatSend.disabled = true;
    }
  }, error => { chatStatusEl.textContent = friendlyError(error); });
}
async function loadJudaavChatInbox() {
  const user = auth.currentUser;
  if (!user) return showAuth("login");
  chatThreadsEl.innerHTML = '<div class="jac-empty">Loading chats…</div>';
  try {
    const friendsSnap = await getDocs(collection(db,"users",user.uid,"friends"));
    chatFriends = friendsSnap.docs.map(d => d.data()).filter(f => f.uid);
    if (inboxUnsubscribe) inboxUnsubscribe();
    const inboxQuery = query(collection(db,"chats"),where("participants","array-contains",user.uid),orderBy("updatedAt","desc"),limit(50));
    inboxUnsubscribe = onSnapshot(inboxQuery, snapshot => {
      const chats = snapshot.docs.map(d => {
        const data = d.data();
        const peerUid = (data.participants || []).find(uid => uid !== user.uid);
        const peer = chatFriends.find(f => f.uid === peerUid);
        return {id:d.id,peerUid,peerName:peer?.name || data.participantNames?.[peerUid] || "JUDAAV friend",lastMessage:data.lastMessage || ""};
      });
      renderChatThreads(chats);
    }, error => {
      chatThreadsEl.replaceChildren();
      const note = document.createElement("div"); note.className="jac-empty"; note.textContent=friendlyError(error);
      chatThreadsEl.append(note);
    });
  } catch(error) {
    chatThreadsEl.replaceChildren();
    const note = document.createElement("div"); note.className="jac-empty"; note.textContent=friendlyError(error);
    chatThreadsEl.append(note);
  }
}
async function openJudaavChatInbox(friend = null) {
  if (!auth.currentUser) return showAuth("login");
  chatLayer.classList.add("open");
  await loadJudaavChatInbox();
  if (friend) openJudaavChatWith(friend);
}
chatLayer.querySelector("#jac-close").addEventListener("click", () => {
  chatLayer.classList.remove("open"); stopActiveChatListener();
  if (window.__judaavMessagesUnsub) { window.__judaavMessagesUnsub(); window.__judaavMessagesUnsub=null; }
});
chatLayer.addEventListener("click",e=>{if(e.target===chatLayer){chatLayer.classList.remove("open");stopActiveChatListener();}});
chatLayer.querySelector("#jac-form").addEventListener("submit",async event=>{
  event.preventDefault();
  const user=auth.currentUser, textValue=chatInput.value.trim(), chatId=activeChatId;
  if(!user||!chatId||!textValue)return;
  chatSend.disabled=true; chatStatusEl.textContent="Sending…";
  try{
    const chatRef=doc(db,"chats",chatId);
    const chatSnap=await getDoc(chatRef);
    if(!chatSnap.exists()||!chatSnap.data().participants?.includes(user.uid)) throw new Error("Conversation not found.");
    await addDoc(collection(db,"chats",chatId,"messages"),{
      senderId:user.uid, text:textValue, createdAt:serverTimestamp()
    });
    await updateDoc(chatRef,{lastMessage:textValue.slice(0,180),lastSenderId:user.uid,updatedAt:serverTimestamp()});
    chatInput.value=""; chatStatusEl.textContent="";
  }catch(error){chatStatusEl.textContent=friendlyError(error);}
  finally{chatSend.disabled=false;chatInput.focus();}
});

// Open messaging from header, mobile navigation and preview message rows.
["messages","allMessages","openChat","mobileChat"].forEach(id=>{
  const el=document.getElementById(id);
  if(el) el.onclick=event=>{event.preventDefault();openJudaavChatInbox();};
});
document.querySelectorAll(".chat").forEach(el=>el.addEventListener("click",()=>openJudaavChatInbox()));

// Friends list gets a Chat action beside each accepted friend.
const originalFriendRow = friendRow;
friendRow = function(person, actionText, actionFn, secondary = false) {
  const row = originalFriendRow(person, actionText, actionFn, secondary);
  if (friendsTab === "friends" && person.uid) {
    const button=document.createElement("button");
    button.type="button"; button.className="jaf-action"; button.textContent="Chat";
    button.addEventListener("click",()=>{friendsLayer.classList.remove("open");openJudaavChatInbox(person);});
    row.append(button);
  }
  return row;
};
