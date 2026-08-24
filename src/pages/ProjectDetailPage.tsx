import { ArrowLeft, Check, ExternalLink, Star, ThumbsUp } from 'lucide-react';
import type { Route } from '@/lib/router';
import { routeHash } from '@/lib/router';
import { ProjectCard } from '@/components/ProjectViews';

type ProjectWithVotes = import('@/lib/supabase').Project & { vote_count: number; has_voted: boolean };

type Props = {
  project: ProjectWithVotes | null;
  allProjects: ProjectWithVotes[];
  onVote: (id: string) => void;
  navigate: (route: Route) => void;
};

export function ProjectDetailPage({ project, allProjects, onVote, navigate }: Props) {
  if (!project) {
    return (
      <div className="detail-page">
        <div className="empty-state">
          <h3>Projeto não encontrado</h3>
          <p>O projeto que você procura pode ter sido removido.</p>
          <button className="back-button" onClick={() => navigate({ name: 'explore' })}>
            <ArrowLeft size={16} /> Voltar para explorar
          </button>
        </div>
      </div>
    );
  }

  const related = allProjects.filter((p) => p.id !== project.id && p.category === project.category).slice(0, 3);

  return (
    <div className="detail-page">
      <button className="back-button" onClick={() => navigate({ name: 'explore' })}>
        <ArrowLeft size={16} /> Voltar para explorar
      </button>
      <div className="detail-layout">
        <div className="detail-image" style={{ backgroundColor: project.accent_color }}>
          <img src={project.image_url} alt={project.title} />
          <span className="detail-image-label">{project.category} · {project.year}</span>
        </div>
        <div className="detail-info">
          <div className="eyebrow"><span className="eyebrow-line" /> ficha do projeto</div>
          <h1>{project.title}</h1>
          <p className="detail-studio">por {project.studio}</p>
          <p className="detail-description">{project.description}</p>
          <div className="tag-list">
            {project.tags.map((tag) => <span key={tag}>#{tag}</span>)}
          </div>
          <div className="detail-stats">
            <div className="stat-item">
              <ThumbsUp size={18} />
              <div><strong>{project.vote_count}</strong><span>votos da comunidade</span></div>
            </div>
            <div className="stat-item">
              <Star size={18} />
              <div><strong>{project.is_featured ? 'Sim' : 'Ainda não'}</strong><span>projeto em destaque</span></div>
            </div>
          </div>
          <div className="detail-actions">
            <button className={`vote-main ${project.has_voted ? 'is-voted' : ''}`} onClick={() => onVote(project.id)}>
              {project.has_voted ? <><Check size={17} /> Voto registrado</> : <><ThumbsUp size={17} /> Votar neste projeto</>}
              <span className="vote-count">{project.vote_count}</span>
            </button>
            <button className="reference-button"><ExternalLink size={16} /> Ver referência</button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="related-section">
          <div className="section-heading">
            <div><div className="eyebrow"><span className="eyebrow-line" /> mesma área</div><h2>Projetos relacionados</h2></div>
            <a className="see-all" href={routeHash({ name: 'explore' })} onClick={(e) => { e.preventDefault(); navigate({ name: 'explore' }); }}>Ver todos</a>
          </div>
          <div className="project-grid">
            {related.map((p) => <ProjectCard key={p.id} project={p} onVote={onVote} navigate={navigate} />)}
          </div>
        </section>
      )}
    </div>
  );
}
