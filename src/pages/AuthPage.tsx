import { useState } from 'react';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import type { Route } from '@/lib/router';
import { routeHash } from '@/lib/router';
import type { AuthUser } from '@/lib/supabase';

type Props = {
  mode: 'login' | 'signup';
  navigate: (route: Route) => void;
  onSignIn: (email: string, password: string) => Promise<unknown>;
  onSignUp: (email: string, password: string, displayName: string) => Promise<unknown>;
};

export function AuthPage({ mode, navigate, onSignIn, onSignUp }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isSignup = mode === 'signup';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isSignup) {
        await onSignUp(email, password, displayName);
      } else {
        await onSignIn(email, password);
      }
      navigate({ name: 'dashboard' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro inesperado';
      if (message.includes('already registered') || message.includes('already been registered')) {
        setError('Este e-mail já está cadastrado. Tente entrar.');
      } else if (message.includes('Invalid login')) {
        setError('E-mail ou senha incorretos.');
      } else if (message.includes('Email')) {
        setError('Verifique seu e-mail e tente novamente.');
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="eyebrow"><span className="eyebrow-line" /> {isSignup ? 'criar conta' : 'bem-vindo de volta'}</div>
          <h1>{isSignup ? 'Junte-se ao lume' : 'Entrar na sua conta'}</h1>
          <p>{isSignup ? 'Crie sua conta para enviar projetos e acompanhar envios.' : 'Acesse seu painel para gerenciar seus projetos.'}</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <label className="form-field">
              <span>Nome de exibição</span>
              <div className="input-wrap">
                <User size={17} />
                <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required placeholder="Como podemos te chamar?" />
              </div>
            </label>
          )}
          <label className="form-field">
            <span>E-mail</span>
            <div className="input-wrap">
              <Mail size={17} />
              <input value={email} onChange={(e) => setEmail(e.target.value)} required type="email" placeholder="voce@email.com" />
            </div>
          </label>
          <label className="form-field">
            <span>Senha</span>
            <div className="input-wrap">
              <Lock size={17} />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                type={showPassword ? 'text' : 'password'}
                placeholder={isSignup ? 'mínimo 6 caracteres' : 'sua senha'}
                minLength={6}
              />
              <button type="button" className="toggle-password" onClick={() => setShowPassword((s) => !s)} aria-label="Mostrar/esconder senha">
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </label>

          {error && (
            <div className="form-error">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <button type="submit" className="submit-button" disabled={loading}>
            {loading ? <><Loader2 size={18} className="spin" /> Entrando...</> : <>{isSignup ? 'Criar conta' : 'Entrar'} <ArrowRight size={17} /></>}
          </button>
        </form>

        <div className="auth-footer">
          {isSignup ? (
            <>Já tem conta? <a href={routeHash({ name: 'login' })} onClick={(e) => { e.preventDefault(); navigate({ name: 'login' }); }}>Entrar</a></>
          ) : (
            <>Ainda não tem conta? <a href={routeHash({ name: 'signup' })} onClick={(e) => { e.preventDefault(); navigate({ name: 'signup' }); }}>Criar conta</a></>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProtectedRoute({ user, loading, navigate, children }: { user: AuthUser | null; loading: boolean; navigate: (route: Route) => void; children: React.ReactNode }) {
  if (loading) {
    return (
      <div className="page-loading">
        <Loader2 size={28} className="spin" />
        <p>Carregando...</p>
      </div>
    );
  }
  if (!user) {
    return (
      <div className="auth-required">
        <div className="auth-required-card">
          <Lock size={32} />
          <h2>Acesso restrito</h2>
          <p>Você precisa estar logado para acessar esta página.</p>
          <button className="cta-button" onClick={() => navigate({ name: 'login' })}>Entrar na minha conta</button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
