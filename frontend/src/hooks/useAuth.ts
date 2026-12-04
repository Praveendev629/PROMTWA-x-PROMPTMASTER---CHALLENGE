import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet, clearToken, getToken } from '../services/api';
import type { User } from '../types/api';

interface AuthState {
  user: User | null;
  loading: boolean;
}

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
  });
  const navigate = useNavigate();

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setState({ user: null, loading: false });
      return null;
    }
    try {
      const data = await apiGet<{ user: User }>('/api/auth/me');
      setState({ user: data.user, loading: false });
      return data.user;
    } catch {
      clearToken();
      setState({ user: null, loading: false });
      return null;
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(() => {
    clearToken();
    setState({ user: null, loading: false });
    navigate('/login');
  }, [navigate]);

  return { user: state.user, loading: state.loading, refresh, logout };
}

export function isAuthenticated(): boolean {
  return !!getToken();
}
