// src/components/CheckAdminButton.jsx
import React from 'react';
import { authHeaders } from '../../authHeaders';
import { auth } from '../../firebase';
import { toast } from 'react-toastify';

const CheckAdminButton = () => {
 const checkAdminStatus = async () => {
  const user = auth.currentUser;
  if (!user) {
    alert("No user logged in.");
    return;
  }

  try {
    const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/admin-check`, {
      method: 'GET',
      headers: await authHeaders(user),
    });

    if (response.ok) {
      toast.success('You are an admin!');
    } else {
      toast.error('You are not an admin.');
    }

  } catch (err) {
    console.error('Admin check failed:', err);
    alert('Something went wrong.');
  }
};
  return (
    <button onClick={checkAdminStatus}>Check Admin Access</button>
  );
};

export default CheckAdminButton;

