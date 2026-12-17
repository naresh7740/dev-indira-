import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { initial, type Site, type Inquiry } from "../data/site";
const e = import.meta.env;
const app = initializeApp({
  apiKey: e.VITE_FIREBASE_API_KEY,
  authDomain: e.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: e.VITE_FIREBASE_PROJECT_ID,
  storageBucket: e.VITE_FIREBASE_STORAGE_BUCKET,
  appId: e.VITE_FIREBASE_APP_ID,
});
const db = getFirestore(app),
  auth = getAuth(app),
  site = doc(db, "public/site"),
  inbox = collection(db, "enquiries");
export async function login(email: string, password: string) {
  await setPersistence(auth, browserSessionPersistence);
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  if ((await user.getIdTokenResult(true)).claims.admin !== true) {
    await logout();
    throw Error("Administrator access required");
  }
}
export const logout = () => signOut(auth);
export async function load() {
  return ((await getDoc(site)).data() as Site) || initial;
}
export const save = (data: Site) => setDoc(site, data);
export const send = (details: string) =>
  addDoc(inbox, { details, date: new Date().toISOString(), closed: false });
export const list = async () =>
  (await getDocs(inbox)).docs.map(
    (d) => ({ ...d.data(), id: d.id }) as Inquiry,
  );
export const change = (q: Inquiry, remove: boolean) =>
  remove
    ? deleteDoc(doc(inbox, q.id))
    : updateDoc(doc(inbox, q.id), { closed: !q.closed });
export async function upload(file: File) {
  const target = ref(getStorage(app), "images/" + crypto.randomUUID());
  await uploadBytes(target, file);
  return getDownloadURL(target);
}
