'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Sparkles,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { Header } from '../../components/layout/Header';
import {
  ChristmasHeaderLightsStrip,
  ChristmasSnowOverlay,
} from '../../components/holiday/ChristmasDecor';
import { sanitizeNextPath } from '../../lib/auth/session';
import { API_BASE, authApi, LoginChallengeResponse } from '../../lib/api';
import { getErrorMessage } from '../../lib/utils/error-message';
import { LoginForm, RegisterForm } from '../../features/auth/components/AuthForms';
import { TwoFactorVerifyForm } from '../../features/auth/components/TwoFactorVerifyForm';

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [regName, setRegName] = useState('');
  const [regAlias, setRegAlias] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [twoFactorChallenge, setTwoFactorChallenge] = useState<{
    tempToken: string;
    email: string;
  } | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const completeAuthenticatedLogin = (data: LoginChallengeResponse) => {
    if (data.accessToken) {
      const userName = data.user?.customerName || data.user?.email?.split('@')[0] || 'Mi Cuenta';
      localStorage.setItem('access_token', data.accessToken);
      if (data.refreshToken) localStorage.setItem('refresh_token', data.refreshToken);
      localStorage.setItem('user_role', data.user?.role || 'CLIENT');
      localStorage.setItem('user_name', userName);
      localStorage.setItem('user_alias', data.user?.alias || '');
      localStorage.setItem('user_email', data.user?.email || email.trim());
      localStorage.setItem('user_phone', data.user?.customerPhone || '');
      localStorage.setItem('user_id', data.user?.id || '');
    }

    setFeedback({
      type: 'success',
      text: '¡Sesión iniciada con éxito! Redirigiendo...',
    });

    setTimeout(() => {
      if (data.user?.role === 'ADMIN' || data.user?.role === 'OPERARIO') {
        router.replace('/admin/production');
      } else {
        router.replace(sanitizeNextPath(new URLSearchParams(window.location.search).get('next')) || '/');
      }
    }, 800);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!email.trim() || !password.trim()) {
      setFeedback({ type: 'error', text: 'Debes ingresar tu correo y contraseña.' });
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Credenciales inválidas. Verifica tu correo y contraseña.');
      }

      if (data.requiresTwoFactor && data.tempToken) {
        setTwoFactorChallenge({ tempToken: data.tempToken, email: data.email || email.trim() });
        return;
      }

      completeAuthenticatedLogin(data);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Error al conectar con el servidor de autenticación.') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyTwoFactor = async (code: string) => {
    if (!twoFactorChallenge) return;
    setFeedback(null);
    try {
      setIsSubmitting(true);
      const data = await authApi.verifyTwoFactorLogin(twoFactorChallenge.tempToken, code);
      completeAuthenticatedLogin(data);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Código de verificación incorrecto o expirado.') });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!regEmail.trim() || !regPassword.trim()) {
      setFeedback({ type: 'error', text: 'Debes ingresar correo y contraseña.' });
      return;
    }

    if (regPassword.length < 6) {
      setFeedback({ type: 'error', text: 'La contraseña debe tener al menos 6 caracteres.' });
      return;
    }

    try {
      setIsSubmitting(true);
      const resReg = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regEmail.trim(),
          password: regPassword.trim(),
          customerName: regName.trim() || regEmail.trim().split('@')[0],
          alias: regAlias.trim().slice(0, 16) || undefined,
          customerPhone: regPhone.trim(),
        }),
      });

      const dataReg = await resReg.json();
      if (!resReg.ok) {
        throw new Error(dataReg.message || 'Error al registrar la cuenta.');
      }

      const resLogin = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: regEmail.trim(),
          password: regPassword.trim(),
        }),
      });

      const dataLogin = await resLogin.json();
      if (resLogin.ok && dataLogin.accessToken) {
        const userName = regName.trim() || dataLogin.user?.customerName || regEmail.trim().split('@')[0];
        localStorage.setItem('access_token', dataLogin.accessToken);
        if (dataLogin.refreshToken) localStorage.setItem('refresh_token', dataLogin.refreshToken);
        localStorage.setItem('user_role', 'CLIENT');
        localStorage.setItem('user_name', userName);
        localStorage.setItem('user_alias', dataLogin.user?.alias || regAlias.trim().slice(0, 16));
        localStorage.setItem('user_email', regEmail.trim());
        localStorage.setItem('user_phone', regPhone.trim());
        localStorage.setItem('user_id', dataLogin.user?.id || '');
      }

      setFeedback({
        type: 'success',
        text: '¡Cuenta creada con éxito! Redirigiendo...',
      });

      setTimeout(() => {
        router.replace(sanitizeNextPath(new URLSearchParams(window.location.search).get('next')) || '/');
      }, 1000);
    } catch (err: unknown) {
      setFeedback({ type: 'error', text: getErrorMessage(err, 'Error al registrar usuario.') });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0e0e0e] text-[#121212] font-sans selection:bg-neutral-900 selection:text-white flex flex-col justify-between">
      <div className="bg-[#121212] text-white border-b border-[#C9A45C]/35 text-[10px] sm:text-[11px] tracking-[0.08em] sm:tracking-[0.15em] uppercase text-center py-2.5 px-4 font-semibold flex items-center justify-center gap-2 relative z-20">
        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
        <span>PORTAL DE ACCESO CLIENTES &amp; TALLER • AMIAS LIMA 2026</span>
      </div>

      <Header />
      <ChristmasHeaderLightsStrip />

      <main className="flex-1 relative overflow-hidden flex items-center justify-center px-5 sm:px-6 py-12 sm:py-16">
        <ChristmasSnowOverlay density="light" />
        <img
          src="/images/cotton-craft-stack.jpg"
          alt="Fondo textil AMIAS Textile Studio"
          className="absolute inset-0 w-full h-full object-cover opacity-40 scale-105"
        />
        <div className="absolute inset-0 bg-[#0d0d0d]/70 backdrop-blur-[2px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,164,92,0.16),transparent_65%)]" />

        <div className="relative z-10 w-full max-w-md space-y-5">
          {!twoFactorChallenge && (
            <div className="flex border border-[#C9A45C]/30 bg-white/10 backdrop-blur-sm rounded-2xl p-1 gap-1">
              <button
                onClick={() => { setActiveTab('login'); setFeedback(null); }}
                className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider transition rounded-xl flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'login' ? 'bg-[#E6C987] text-[#121212] shadow-sm' : 'text-neutral-200 hover:text-white'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Iniciar Sesión</span>
              </button>
              <button
                onClick={() => { setActiveTab('register'); setFeedback(null); }}
                className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider transition rounded-xl flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeTab === 'register' ? 'bg-[#E6C987] text-[#121212] shadow-sm' : 'text-neutral-200 hover:text-white'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Crear Cuenta</span>
              </button>
            </div>
          )}

          {feedback && (
            <div
              className={`p-4 border text-xs font-semibold flex items-center gap-2 rounded-2xl ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-red-50 border-red-300 text-red-800'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {twoFactorChallenge ? (
            <TwoFactorVerifyForm
              email={twoFactorChallenge.email}
              isSubmitting={isSubmitting}
              onVerify={handleVerifyTwoFactor}
              onCancel={() => {
                setTwoFactorChallenge(null);
                setFeedback(null);
              }}
            />
          ) : activeTab === 'login' ? (
            <LoginForm
              email={email}
              password={password}
              isSubmitting={isSubmitting}
              onChangeEmail={setEmail}
              onChangePassword={setPassword}
              onSubmit={handleLogin}
            />
          ) : (
            <RegisterForm
              regName={regName}
              regAlias={regAlias}
              regPhone={regPhone}
              regEmail={regEmail}
              regPassword={regPassword}
              isSubmitting={isSubmitting}
              onChangeName={setRegName}
              onChangeAlias={setRegAlias}
              onChangePhone={setRegPhone}
              onChangeEmail={setRegEmail}
              onChangePassword={setRegPassword}
              onSubmit={handleRegister}
            />
          )}
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#121212] py-5 text-center text-[11px] text-neutral-400 relative z-20">
        © 2026 AMIAS Textile Studio. Todos los derechos reservados. Lima, Perú.
      </footer>
    </div>
  );
}
