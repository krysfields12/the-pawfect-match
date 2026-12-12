import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { updateProfile, verifyBeforeUpdateEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { shrinkImage, loadProfilePhoto, saveProfilePhoto } from '../lib/profilePhoto';
import { useAuth } from '../lib/AuthContext';

const PROVIDERS = { password: 'Email and password', 'google.com': 'Google' };

export default function Account() {
  const { user, ready, isAdmin } = useAuth();
  const [name, setName] = useState(null);
  const [email, setEmail] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const uid = user?.uid;

  useEffect(() => {
    if (!uid) return undefined;
    let live = true;
    loadProfilePhoto(uid)
      .then((saved) => { if (live && saved) setPhoto(saved); })
      .catch(() => {});
    return () => { live = false; };
  }, [uid]);

  if (!ready) return <p className="loading">Loading your account…</p>;
  if (!user) return <Navigate to="/login?next=/account" replace />;

  const displayName = name ?? user.displayName ?? '';
  const emailValue = email ?? user.email ?? '';
  const photoURL = photo ?? user.photoURL;
  const initial = (user.displayName || user.email || '?').charAt(0).toUpperCase();

  const saveName = async (e) => {
    e.preventDefault();
    setBusy('name');
    try {
      await updateProfile(auth.currentUser, { displayName: displayName.trim() });
      toast.success('Name saved');
    } catch {
      toast.error("Couldn't save your name. Try again.");
    } finally {
      setBusy('');
    }
  };

  const saveEmail = async (e) => {
    e.preventDefault();
    if (emailValue === user.email) return;
    setBusy('email');
    try {
      await verifyBeforeUpdateEmail(auth.currentUser, emailValue);
      toast.success(`We sent a link to ${emailValue}. Your email changes when you open it.`);
    } catch (err) {
      toast.error(
        err.code === 'auth/requires-recent-login'
          ? 'For security, sign out and sign back in, then change your email.'
          : "Couldn't change your email. Check the address and try again."
      );
    } finally {
      setBusy('');
    }
  };

  const uploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Choose an image file.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error('Choose an image under 15 MB.');
      return;
    }
    setBusy('photo');
    try {
      const small = await shrinkImage(file);
      await saveProfilePhoto(user.uid, small);
      setPhoto(small);
      setImgFailed(false);
      toast.success('Photo updated');
    } catch {
      toast.error("Couldn't upload your photo. Try again.");
    } finally {
      setBusy('');
      e.target.value = '';
    }
  };

  const usesPassword = user.providerData.some((p) => p.providerId === 'password');

  return (
    <div className="page page-narrow">
      <header className="page-head">
        <h1>Account</h1>
      </header>

      <div className="kennel account-card">
        <div className="account-photo">
          {photoURL && !imgFailed
            ? <img src={photoURL} alt="" onError={() => setImgFailed(true)} />
            : <span aria-hidden="true">{initial}</span>}
          <label className="btn btn-secondary btn-sm">
            {busy === 'photo' ? 'Uploading…' : 'Change photo'}
            <input type="file" accept="image/*" className="sr-only" onChange={uploadPhoto} disabled={busy === 'photo'} />
          </label>
        </div>

        <form onSubmit={saveName} className="account-row">
          <div className="field">
            <label htmlFor="acct-name">Display name</label>
            <input id="acct-name" type="text" value={displayName} onChange={(e) => setName(e.target.value)} />
          </div>
          <button className="btn btn-secondary btn-sm" disabled={busy === 'name' || displayName === (user.displayName || '')}>Save name</button>
        </form>

        <form onSubmit={saveEmail} className="account-row">
          <div className="field">
            <label htmlFor="acct-email">Email</label>
            <input id="acct-email" type="email" value={emailValue} onChange={(e) => setEmail(e.target.value)} disabled={!usesPassword} />
            {!usesPassword && <span className="small muted">Managed by your Google account.</span>}
          </div>
          {usesPassword && (
            <button className="btn btn-secondary btn-sm" disabled={busy === 'email' || emailValue === user.email}>Change email</button>
          )}
        </form>

        <dl className="facts account-facts">
          <div className="fact"><dt>Signs in with</dt><dd>{user.providerData.map((p) => PROVIDERS[p.providerId] || p.providerId).join(', ')}</dd></div>
          <div className="fact"><dt>Email verified</dt><dd>{user.emailVerified ? 'Yes' : 'No'}</dd></div>
        </dl>

        <div className="row-actions">
          <Link to="/matches" className="btn btn-quiet">My matches</Link>
          {isAdmin && <Link to="/admin" className="btn btn-quiet">Admin tools</Link>}
        </div>
      </div>
    </div>
  );
}
