import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  orderBy,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

export async function profiliGetir(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function profilKaydet(uid, data) {
  await setDoc(doc(db, 'users', uid), data, { merge: true });
}

export async function aktiviteEkle(uid, activityData) {
  const ref = await addDoc(
    collection(db, 'users', uid, 'activities'),
    {
      ...activityData,
      createdAt: serverTimestamp(),
    }
  );
  return ref.id;
}

export async function aktiviteleriGetir(uid) {
  const q = query(
    collection(db, 'users', uid, 'activities'),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({
    id: d.id,
    ...d.data(),
  }));
}

export function aktiviteleriDinle(uid, callback, onError) {
  const q = query(
    collection(db, 'users', uid, 'activities'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    snap => {
      const list = snap.docs.map(d => ({
        id: d.id,
        ...d.data(),
      }));
      callback(list);
    },
    onError
  );
}

export async function aktiviteGuncelle(uid, activityId, data) {
  await updateDoc(
    doc(db, 'users', uid, 'activities', activityId),
    data
  );
}

export async function aktiviteSil(uid, activityId) {
  await deleteDoc(
    doc(db, 'users', uid, 'activities', activityId)
  );
}

export async function rozetKaydet(uid, badge) {
  const ref = doc(db, 'users', uid, 'achievements', badge.id);
  return await runTransaction(db, async transaction => {
    const snap = await transaction.get(ref);
    if (snap.exists()) {
      return false;
    }
    transaction.set(ref, {
      id: badge.id,
      name: badge.name,
      earnedAt: serverTimestamp(),
    });
    return true;
  });
}