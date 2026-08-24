import { useEffect, useState } from 'react';
import { ArrowUpRight, Layers3, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { routeHash, type Route } from '@/lib/router';
import type { AuthUser } from '@/lib/supabase';

type Props = {
  navigate: (route: Route) => void;
  user: AuthUser | null;
  onSignOut: () => Promise<void>;
};

const navItems: { label: string; route: Route }[] = [
  { label: 'Explorar', route: { name: 'explore' } },
  { label: 'Manifesto', route: { name: 'about' } },
  { label: 'Sobre o lume', route: { name: 'about' } },
];

export function Header({ navigate, user, onSignOut }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (route: Route) => {
    navigate(route);
    setMenuOpen(false);
  };

  const handleSignOut = async () => {
    await onSignOut();
    navigate({ name: 'home' });
    setMenuOpen(false);
  };

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <button className="brand" onClick={() => go({ name: 'home' })} aria-label="Voltar para início">
        <span className="brand-mark"><Layers3 size={18} strokeWidth={2.4} /></span>
        <span>lume<span className="brand-dot">.</span></span>
      </button>
      <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`}>
        {navItems.map((item, index) => (
          <a key={index} href={routeHash(item.route)} onClick={(e) => { e.preventDefault(); go(item.route); }}>{item.label}</a>
        ))}
        {user && (
          <a href={routeHash({ name: 'dashboard' })} onClick={(e) => { e.preventDefault(); go({ name: 'dashboard' }); }}>Painel</a>
        )}
        {!user && (
          <a href={routeHash({ name: 'login' })} onClick={(e) => { e.preventDefault(); go({ name: 'login' }); }} className="nav-auth-mobile">Entrar</a>
        )}
        {user && (
          <button className="nav-auth-mobile sign-out-btn" onClick={handleSignOut}>Sair</button>
        )}
      </nav>
      <div className="header-actions">
        {user ? (
          <div className="user-menu">
            <button className="header-link" onClick={() => go({ name: 'submit' })}>
              Enviar projeto <ArrowUpRight size={15} />
            </button>
            <button className="user-badge" onClick={() => go({ name: 'dashboard' })} aria-label="Ir para o painel">
              <UserIcon size={16} />
              <span>{user.display_name || user.email.split('@')[0]}</span>
            </button>
            <button className="sign-out-icon" onClick={handleSignOut} aria-label="Sair">
              <LogOut size={17} />
            </button>
          </div>
        ) : (
          <>
            <button className="header-link" onClick={() => go({ name: 'submit' })}>
              Enviar projeto <ArrowUpRight size={15} />
            </button>
            <button className="header-auth" onClick={() => go({ name: 'login' })}>Entrar</button>
          </>
        )}
        <button className="menu-button" onClick={() => setMenuOpen((open) => !open)} aria-label="Abrir menu">
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
    </header>
  );
}

export function Footer({ navigate }: { navigate: (route: Route) => void }) {
  return (
    <footer className="site-footer">
      <button className="footer-brand" onClick={() => navigate({ name: 'home' })}>
        lume<span className="brand-dot">.</span>
      </button>
      <span>feito com intenção, desde 2024</span>
      <div>
        <a href="#/explorar">Explorar</a>
        <a href="#/enviar">Enviar</a>
        <a href="#/sobre">Sobre</a>
      </div>
    </footer>
  );
}
