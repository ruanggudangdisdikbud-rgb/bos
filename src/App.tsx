/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useCallback, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { DinasApp } from './components/DinasApp';
import { LoginView } from './components/LoginView';
import { SekolahApp } from './components/SekolahApp';
import type { AuthUser } from './types/api';

interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

export default function App() {
  // Keep auth token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const handleNotify = useCallback((type: 'success' | 'error', text: string) => {
    const id = Date.now();
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 4500);
  }, []);

  const handleLoginSuccess = useCallback((newToken: string, loggedUser: AuthUser) => {
    setToken(newToken);
    setUser(loggedUser);
  }, []);

  const handleLogout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <>
      {!token || !user ? (
        <LoginView onLoginSuccess={handleLoginSuccess} />
      ) : user.role === 'dinas' ? (
        <DinasApp token={token} user={user} onLogout={handleLogout} onNotify={handleNotify} />
      ) : (
        <SekolahApp token={token} user={user} onLogout={handleLogout} onNotify={handleNotify} />
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-lg flex items-start gap-2.5 text-xs font-medium ${
            toast.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-900'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          )}
          <span className="flex-1 leading-relaxed">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-slate-400 hover:text-slate-700 cursor-pointer"
            aria-label="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
}
