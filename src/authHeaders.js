import { auth } from './firebase';

// Returns an Authorization header with the signed-in user's Firebase ID token.
// The server verifies this token instead of trusting a client-sent UID.
export async function authHeaders(user = auth.currentUser) {
  if (!user) throw new Error('Not signed in');
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}
