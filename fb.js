import { firebaseConfig, ADMIN_EMAILS } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signInAnonymously, signInWithPopup, GoogleAuthProvider, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, collection, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

window.fbReady = (async function () {
  if (String(firebaseConfig.apiKey).indexOf("PASTE") === 0) throw new Error("not configured");
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const fs = getFirestore(app);
  const isAdminUser = u => !!(u && !u.isAnonymous && u.email && u.emailVerified && ADMIN_EMAILS.map(e => e.toLowerCase()).includes(u.email.toLowerCase()));
  let user = await new Promise(res => { const off = onAuthStateChanged(auth, u => { off(); res(u); }); });
  const wantAdmin = location.hash === "#admin";
  if (!user && !wantAdmin) { try { user = (await signInAnonymously(auth)).user; } catch (e) { user = null; } }
  const owner = isAdminUser(user);
  const db = {
    doc: path => ({
      get: () => getDoc(doc(fs, path)).then(s => ({ exists: s.exists(), data: () => s.data(), id: s.id })),
      set: obj => setDoc(doc(fs, path), obj)
    }),
    collection: name => ({
      onSnapshot: (ok, bad) => onSnapshot(collection(fs, name),
        s => ok({ docs: s.docs.map(d => ({ id: d.id, data: () => d.data() })) }), bad)
    })
  };
  return {
    db, isOwner: owner, uid: user ? user.uid : null,
    signInAdmin: async () => {
      const r = await signInWithPopup(auth, new GoogleAuthProvider());
      if (isAdminUser(r.user)) return true;
      await signOut(auth); return false;
    }
  };
})();
