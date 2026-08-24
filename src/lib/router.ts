import { useCallback, useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'explore' }
  | { name: 'project'; id: string }
  | { name: 'submit' }
  | { name: 'about' }
  | { name: 'login' }
  | { name: 'signup' }
  | { name: 'dashboard' };

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return { name: 'home' };
  const parts = clean.split('/');
  if (parts[0] === 'explorar') return { name: 'explore' };
  if (parts[0] === 'enviar') return { name: 'submit' };
  if (parts[0] === 'sobre') return { name: 'about' };
  if (parts[0] === 'entrar') return { name: 'login' };
  if (parts[0] === 'cadastro') return { name: 'signup' };
  if (parts[0] === 'painel') return { name: 'dashboard' };
  if (parts[0] === 'projeto' && parts[1]) return { name: 'project', id: parts[1] };
  return { name: 'home' };
}

function routeToHash(route: Route): string {
  switch (route.name) {
    case 'home': return '#/';
    case 'explore': return '#/explorar';
    case 'submit': return '#/enviar';
    case 'about': return '#/sobre';
    case 'login': return '#/entrar';
    case 'signup': return '#/cadastro';
    case 'dashboard': return '#/painel';
    case 'project': return `#/projeto/${route.id}`;
  }
}

export function useRouter() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((target: Route) => {
    window.location.hash = routeToHash(target);
  }, []);

  return { route, navigate };
}

export function routeHash(route: Route): string {
  return routeToHash(route);
}
