import { Heart, Star } from 'lucide-react';
import type { Route } from '@/lib/router';
import type { Project } from '@/lib/supabase';

type Props = {
  project: Project & { vote_count: number; has_voted: boolean };
  onVote: (id: string) => void;
  navigate: (route: Route) => void;
};

export function ProjectCard({ project, onVote, navigate }: Props) {
  return (
    <article className="project-card" onClick={() => navigate({ name: 'project', id: project.id })}>
      <div className="card-image" style={{ backgroundColor: project.accent_color }}>
        <img src={project.image_url} alt={project.title} loading="lazy" />
        <button
          className={`vote-button ${project.has_voted ? 'voted' : ''}`}
          onClick={(e) => { e.stopPropagation(); onVote(project.id); }}
          aria-label={project.has_voted ? 'Remover voto' : 'Votar no projeto'}
        >
          <Heart size={17} fill={project.has_voted ? 'currentColor' : 'none'} />
        </button>
        {project.is_featured && <span className="card-badge"><Star size={11} fill="currentColor" /> destaque</span>}
      </div>
      <div className="card-content">
        <div className="card-meta"><span>{project.category}</span><span>{project.year}</span></div>
        <h3>{project.title}</h3>
        <p>{project.studio}</p>
        <div className="card-footer">
          <span>{project.vote_count} votos</span>
          <span className="card-link">ver projeto</span>
        </div>
      </div>
    </article>
  );
}
