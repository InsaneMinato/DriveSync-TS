import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import api from '../api/api'
import { useSession } from '../hooks/useSession';

export default function User() {
  const navigate = useNavigate();

  const { checkingSession, isAuthenticated } = useSession();

	if (checkingSession) {
		return <div>Loading...</div>;
	}

	if (isAuthenticated) {
		return <Navigate to="/drive" replace />;
	}
	
  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={async (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const email = formData.get('email');
        const password = formData.get('password');
        if (typeof email !== 'string' || typeof password !== 'string') {
            throw new Error('Email and password are required.');
        }
        await handleLogin(email, password)
        navigate('/drive');
      }}>
        <div>
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" required />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input type="password" id="password" name="password" required />
        </div>
        <button type="submit">Login</button>
      </form>
    </div>

  );
}

async function handleLogin(email: string, password: string) {
  try {
    return await api.login(email, password);
  } catch (err) {
    console.error('Login failed:', err);
    throw err;
  }
}