import { useMemo } from 'react';
import { ChevronRight, MoveUpRight, ArrowUpRight, Sparkles, Layers3, Users, Heart } from 'lucide-react';
import type { Route } from '@/lib/router';
import { routeHash } from '@/lib/router';
import { ProjectCard } from '@/components/ProjectViews';

type ProjectWithVotes = import('@/lib/supabase').Project & { vote_count: number; has_voted: boolean };

type Props = {
  projects: ProjectWithVotes[];
  onVote: (id: string) => void;
  navigate: (route: Route) => void;
};

export function HomePage({ projects, onVote, navigate }: Props) {
  const featured = useMemo(() => projects.filter((p) => p.is_featured).slice(0, 3), [projects]);
  const heroProject = featured[0] ?? projects[0];

  return (
    <>
      <section className="hero" id="manifesto">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> curadoria independente</div>
          <h1>Ideias que<br /><em>deixam marca.</em></h1>
          <p>Uma coleção viva de projetos que tornam o cotidiano mais bonito, consciente e possível.</p>
          <a className="hero-cta" href={routeHash({ name: 'explore' })} onClick={(e) => { e.preventDefault(); navigate({ name: 'explore' }); }}>
            Explorar projetos <ChevronRight size={18} />
          </a>
        </div>
        <div className="hero-art" aria-label="Colagem de projetos selecionados">
          <div className="art-note">01 — {String(projects.length).padStart(2, '0')}</div>
          <div className="art-circle" />
          <div className="art-card art-card-back"><span>projeto<br />do dia</span><MoveUpRight size={20} /></div>
          {heroProject && (
            <div className="art-card art-card-front" onClick={() => navigate({ name: 'project', id: heroProject.id })}>
              <img src={heroProject.image_url} alt={heroProject.title} />
              <div className="art-caption"><span>{heroProject.title}</span><span>{heroProject.category}</span></div>
            </div>
          )}
          <div className="art-label">A beleza mora<br />nos detalhes.</div>
        </div>
      </section>

      <section className="featured-section" id="destaques">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> seleção lume</div><h2>Projetos em destaque</h2></div>
          <a className="see-all" href={routeHash({ name: 'explore' })} onClick={(e) => { e.preventDefault(); navigate({ name: 'explore' }); }}>
            Ver todos <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="project-grid">
          {featured.map((project) => (
            <ProjectCard key={project.id} project={project} onVote={onVote} navigate={navigate} />
          ))}
        </div>
      </section>

      <section className="stats-section">
        <div className="stat-block">
          <div className="stat-icon"><Layers3 size={22} /></div>
          <strong>{projects.length}</strong>
          <span>projetos curados</span>
        </div>
        <div className="stat-block">
          <div className="stat-icon"><Heart size={22} /></div>
          <strong>{projects.reduce((sum, p) => sum + p.vote_count, 0)}</strong>
          <span>votos da comunidade</span>
        </div>
        <div className="stat-block">
          <div className="stat-icon"><Users size={22} /></div>
          <strong>{new Set(projects.map((p) => p.studio)).size}</strong>
          <span>estúdios participantes</span>
        </div>
        <div className="stat-block">
          <div className="stat-icon"><Sparkles size={22} /></div>
          <strong>6</strong>
          <span>áreas criativas</span>
        </div>
      </section>

      <section className="quote-section" id="sobre">
        <div className="quote-mark">"</div>
        <blockquote>Projetos bons não ocupam espaço.<br /><em>Eles abrem espaço.</em></blockquote>
        <div className="quote-author"><span /> lume, plataforma de ideias independentes</div>
      </section>

      <section className="newsletter">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> carta lume</div>
          <h2>Uma dose de<br /><em>inspiração.</em></h2>
        </div>
        <div className="newsletter-form">
          <p>Novos projetos, referências e conversas — direto na sua caixa de entrada.</p>
          <div className="email-input">
            <input placeholder="seu melhor e-mail" aria-label="Seu melhor e-mail" />
            <button aria-label="Assinar newsletter"><ArrowUpRight size={19} /></button>
          </div>
          <small>Sem ruído. Só o que vale a pena.</small>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <div className="eyebrow"><span className="eyebrow-line" /> participation</div>
          <h2>Tem um projeto<br />que merece estar aqui?</h2>
          <p>O lume é um espaço aberto. Envie seu trabalho e faça parte da coleção.</p>
          <button className="cta-button" onClick={() => navigate({ name: 'submit' })}>
            Enviar projeto <ArrowUpRight size={18} />
          </button>
        </div>
      </section>
    </>
  );
}
