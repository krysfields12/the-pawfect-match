// Firestore is loaded only by the pages that need it.
import { getFirestore } from 'firebase/firestore';
import { app } from './firebase';

export const db = getFirestore(app);
