import { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../lib/AuthContext';
import { apiFetch } from '../lib/api';
import { clearBreedCache } from '../lib/useBreeds';

const EMPTY_BREED = { name: '', temperament: '', life_span: '', weight: '', height: '' };

function BreedsTab() {
  const [breeds, setBreeds] = useState([]);
  const [query, setQuery] = useState('');
  const [draft, setDraft] = useState(EMPTY_BREED);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    try {
      const rows = await apiFetch('/api/dog-breeds');
      setBreeds(rows.sort((a, b) => a.name.localeCompare(b.name)));
    } catch {
      toast.error("Couldn't load breeds.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const changed = () => {
    clearBreedCache();
    load();
  };

  const addBreed = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/dog-breeds', { auth: true, method: 'POST', body: draft });
      toast.success(`Added ${draft.name}`);
      setDraft(EMPTY_BREED);
      changed();
    } catch (err) {
      toast.error(`Couldn't add breed: ${err.message}`);
    }
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await apiFetch(`/api/dog-breeds/${editing.id}`, { auth: true, method: 'PUT', body: editing });
      toast.success(`Saved ${editing.name}`);
      setEditing(null);
      changed();
    } catch (err) {
      toast.error(`Couldn't save: ${err.message}`);
    }
  };

  const remove = async (breed) => {
    if (!window.confirm(`Delete ${breed.name}? This can't be undone.`)) return;
    try {
      await apiFetch(`/api/dog-breeds/${breed.id}`, { auth: true, method: 'DELETE' });
      toast.success(`Deleted ${breed.name}`);
      changed();
    } catch (err) {
      toast.error(`Couldn't delete: ${err.message}`);
    }
  };

  const shown = breeds.filter((b) => b.name.toLowerCase().includes(query.toLowerCase()));
  const fields = [
    ['name', 'Name'],
    ['temperament', 'Temperament'],
    ['life_span', 'Life span'],
    ['weight', 'Weight (kg)'],
    ['height', 'Height (cm)'],
  ];

  return (
    <>
      <details className="admin-add">
        <summary>Add a breed</summary>
        <form onSubmit={addBreed} className="admin-form">
          {fields.map(([key, label]) => (
            <div className="field" key={key}>
              <label htmlFor={`add-${key}`}>{label}</label>
              <input id={`add-${key}`} type="text" value={draft[key]} required={key === 'name'} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
            </div>
          ))}
          <button className="btn btn-primary btn-sm">Add breed</button>
        </form>
      </details>

      <div className="field admin-search">
        <label htmlFor="admin-breed-search">Find a breed</label>
        <input id="admin-breed-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <ul className="admin-list">
        {shown.map((b) =>
          editing?.id === b.id ? (
            <li key={b.id}>
              <form onSubmit={saveEdit} className="admin-form">
                {fields.map(([key, label]) => (
                  <div className="field" key={key}>
                    <label htmlFor={`edit-${key}`}>{label}</label>
                    <input id={`edit-${key}`} type="text" value={editing[key] || ''} onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} />
                  </div>
                ))}
                <div className="row-actions">
                  <button className="btn btn-primary btn-sm">Save</button>
                  <button type="button" className="btn btn-quiet btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                </div>
              </form>
            </li>
          ) : (
            <li key={b.id}>
              <div>
                <strong>{b.name}</strong>
                <span className="small muted"> {b.temperament}</span>
              </div>
              <div className="row-actions">
                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(b)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(b)}>Delete</button>
              </div>
            </li>
          )
        )}
      </ul>
    </>
  );
}

function UsersTab({ currentUid }) {
  const [users, setUsers] = useState([]);
  const [names, setNames] = useState({});

  const load = useCallback(async () => {
    try {
      setUsers(await apiFetch('/api/admin/users', { auth: true }));
    } catch {
      toast.error("Couldn't load users.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveName = async (u) => {
    try {
      await apiFetch(`/api/admin/users/${u.id}`, { auth: true, method: 'PUT', body: { displayName: names[u.id] } });
      toast.success('Name saved');
      load();
    } catch {
      toast.error("Couldn't save the name.");
    }
  };

  const setRole = async (u, role) => {
    try {
      await apiFetch('/api/set-role', { auth: true, method: 'POST', body: { targetUid: u.id, role } });
      toast.success(role === 'admin' ? `${u.email} is now an admin` : `${u.email} is no longer an admin`);
    } catch {
      toast.error("Couldn't change the role.");
    }
  };

  const remove = async (u) => {
    if (!window.confirm(`Delete the account for ${u.email}? This can't be undone.`)) return;
    try {
      await apiFetch(`/api/delete-user/${u.id}`, { auth: true, method: 'DELETE' });
      toast.success('Account deleted');
      load();
    } catch {
      toast.error("Couldn't delete the account.");
    }
  };

  return (
    <ul className="admin-list">
      {users.map((u) => (
        <li key={u.id}>
          <div className="admin-user">
            <input
              type="text"
              aria-label={`Display name for ${u.email}`}
              value={names[u.id] ?? u.displayName ?? ''}
              placeholder="No name"
              onChange={(e) => setNames({ ...names, [u.id]: e.target.value })}
            />
            <span className="small muted">{u.email}</span>
          </div>
          <div className="row-actions">
            <button className="btn btn-secondary btn-sm" disabled={names[u.id] === undefined} onClick={() => saveName(u)}>Save name</button>
            <button className="btn btn-secondary btn-sm" onClick={() => setRole(u, 'admin')}>Make admin</button>
            {u.id !== currentUid && (
              <>
                <button className="btn btn-quiet btn-sm" onClick={() => setRole(u, 'user')}>Remove admin</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(u)}>Delete</button>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Admin() {
  const { user, isAdmin, ready } = useAuth();
  const [tab, setTab] = useState('breeds');

  if (!ready) return <p className="loading">Checking access…</p>;
  if (!user) return <Navigate to="/login?next=/admin" replace />;
  if (!isAdmin) {
    return (
      <div className="page page-narrow">
        <div className="empty-state">
          <h1 className="h2">Admins only</h1>
          <p className="muted">Your account doesn't have admin access. Ask an existing admin to add you.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Admin</h1>
      </header>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'breeds'} className={tab === 'breeds' ? 'on' : ''} onClick={() => setTab('breeds')}>Breeds</button>
        <button role="tab" aria-selected={tab === 'users'} className={tab === 'users' ? 'on' : ''} onClick={() => setTab('users')}>Users</button>
      </div>
      {tab === 'breeds' ? <BreedsTab /> : <UsersTab currentUid={user.uid} />}
    </div>
  );
}
