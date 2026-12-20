import { useState, useEffect } from 'react';
import api from '../api/api';

export function useSession() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    let active = true;

    api.getCurrentUser()
      .then(() => {
        if (active) setIsAuthenticated(true);
      })
      .catch((err) => {
        if (err?.status !== 401) {
          console.error('Session check failed:', err);
        }
        if (active) setIsAuthenticated(false);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { checkingSession, isAuthenticated };
}