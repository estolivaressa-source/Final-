import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, ArrowRight, AlertTriangle } from 'lucide-react';
import type { UserSession } from '../types/fraud';

interface LoginScreenProps {
  onLogin: (user: UserSession, remember: boolean) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === 'admin@yapeguard.com' && password === 'admin123') {
      onLogin(
        {
          email: 'admin@yapeguard.com',
          name: 'Administrador Antifraude',
          role: 'Supervisor de Operaciones',
        },
        remember
      );
    } else {
      setError('Credenciales inválidas. Utiliza admin@yapeguard.com / admin123');
    }
  };

  const handleAutofill = () => {
    setEmail('admin@yapeguard.com');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yape-900 via-yape-700 to-yape-600 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-yape-200/40 shadow-2xl overflow-hidden animate-fade-in">
        <div className="bg-yape-700 px-8 py-7 text-white text-center border-b border-yape-800/40">
          <div className="mx-auto w-14 h-14 bg-white/12 rounded-xl flex items-center justify-center mb-3.5 border border-white/20">
            <ShieldCheck className="w-8 h-8 text-yapeteal-400" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">YAPE GUARD</h1>
          <p className="text-yape-100 text-sm mt-1">Sistema Inteligente de Detección de Fraudes</p>
          <p className="text-xs text-yape-200 mt-2">
            Simulación académica · Datos ficticios sin conexión real a Yape o BCP
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Usuario institucional
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@yapeguard.com"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-600 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-yape-600 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-slate-300 text-yape-600 focus:ring-yape-500"
              />
              Recordar sesión
            </label>
            <button
              type="button"
              onClick={handleAutofill}
              className="text-yape-700 hover:text-yape-800 font-semibold hover:underline whitespace-nowrap"
            >
              Autocompletar demo
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-yape-600 hover:bg-yape-700 text-white font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Iniciar sesión</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
            <div className="font-semibold text-slate-800">Credenciales de demostración</div>
            <div className="flex items-center justify-between">
              <span>Usuario:</span>
              <code className="font-mono text-yape-700 bg-yape-50 px-2 py-0.5 rounded">
                admin@yapeguard.com
              </code>
            </div>
            <div className="flex items-center justify-between">
              <span>Contraseña:</span>
              <code className="font-mono text-yape-700 bg-yape-50 px-2 py-0.5 rounded">
                admin123
              </code>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
