import React, { useState } from 'react';
import { Building2, Eye, EyeOff, Lock, LogIn, ShieldCheck, User } from 'lucide-react';
import type { AuthUser } from '../types/api';
import { apiFetch } from '../types/api';

interface LoginViewProps {
  onLoginSuccess: (token: string, user: AuthUser) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Masukkan username dan password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await apiFetch<{ token: string; user: AuthUser }>('/api/auth/login', null, {
        method: 'POST',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      onLoginSuccess(result.token, result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login gagal. Periksa kembali kredensial Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden"
      style={{
        background: 'linear-gradient(155deg, #06132b 0%, #0b2149 48%, #102d5e 100%)',
      }}
    >
      {/* Subtle architectural grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #93c5fd 1px, transparent 1px), linear-gradient(to bottom, #93c5fd 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      <div className="relative z-10 w-full max-w-[440px]">
        {/* Institutional Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-white/10 border border-white/20 text-sky-200 mb-4">
            <Building2 className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white">
            SIAK BOSP DISDIKBUD ATAM
          </h1>
          <p className="mt-2 text-sm text-sky-100/80">
            Sistem Informasi Akuntansi Keuangan BOSP · Jenjang SD &amp; SMP
          </p>
        </div>

        {/* Shared Login Card (Server Dinas & Client Sekolah) */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-6 sm:p-8 shadow-2xl shadow-slate-950/40">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">Masuk ke Aplikasi</h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Login Server (Dinas) dan Login Client (Sekolah SD / SMP) menggunakan formulir username dan password di bawah ini.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-username" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Username Dinas atau Username Sekolah"
                  className="w-full h-11 pl-10 pr-3.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600 transition"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-sky-600 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b2149] hover:bg-[#102d5e] disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              {loading ? 'Memverifikasi...' : 'Masuk'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 flex items-start gap-2.5 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-[#0b2149] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Akun sekolah diatur dan diaktifkan melalui Aplikasi Server Dinas. Hubungi operator Disdikbud Aceh Tamiang jika login sekolah belum aktif.
            </p>
          </div>
        </div>

        <p className="text-center mt-6 text-xs text-sky-200/70">
          Dinas Pendidikan dan Kebudayaan Kabupaten Aceh Tamiang
        </p>
      </div>
    </div>
  );
};
