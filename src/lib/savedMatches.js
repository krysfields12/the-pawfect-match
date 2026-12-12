import { collection, getDocs, deleteDoc, addDoc, doc } from 'firebase/firestore';
import { db } from '../firebaseDb';

// Saved matches live at users/{uid}/matches. Saving replaces the previous set.
export async function saveMatches(uid, matches, answers) {
  const ref = collection(db, 'users', uid, 'matches');
  const existing = await getDocs(ref);
  await Promise.all(existing.docs.map((d) => deleteDoc(doc(db, 'users', uid, 'matches', d.id))));
  const savedAt = new Date().toISOString();
  await Promise.all(
    matches.map((m, i) =>
      addDoc(ref, {
        rank: i + 1,
        breedId: m.id,
        name: m.name,
        image_url: m.image_url || null,
        size: m.size || null,
        breed_group: m.breed_group || null,
        score: m.score,
        reasons: m.reasons,
        concerns: m.concerns,
        answers,
        savedAt,
      })
    )
  );
}

export async function loadMatches(uid) {
  const snapshot = await getDocs(collection(db, 'users', uid, 'matches'));
  return snapshot.docs
    .map((d) => ({ docId: d.id, ...d.data() }))
    .sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
}
