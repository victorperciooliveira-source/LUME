import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Route } from '@/lib/router';
import { ProjectCard } from '@/components/ProjectViews';

type ProjectWithVotes = import('@/lib/supabase').Project & { vote_count: number; has_voted: boolean };

type Props = {
  projects: ProjectWithVotes[];
  onVote: (id: string) => void;
  navigate: (route: Route) => void;
};

const categories = ['Todos', 'Arquitetura', 'Branding', 'Editorial', 'Produto', 'Digital', 'Social'];
const sortOptions = [
  { value: 'destaque', label: 'Em destaque' },
  { value: 'votos', label: 'Mais votados' },
  { value: 'recente', label: 'Mais recentes' },
  { value: 'az', label: 'A — Z' },
];

export function ExplorePage({ projects, onVote, navigate }: Props) {
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('destaque');

  const filteredProjects = useMemo(() => {
    let result = projects.filter((project) => {
      const matchesCategory = activeCategory === 'Todos' || project.category === activeCategory;
      const query = search.trim().toLowerCase();
      const matchesSearch = !query || `${project.title} ${project.studio} ${project.category} ${project.tags.join(' ')}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
    result = [...result];
    switch (sort) {
      case 'votos': result.sort((a, b) => b.vote_count - a.vote_count); break;
      case 'recente': result.sort((a, b) => b.created_at.localeCompare(a.created_at)); break;
      case 'az': result.sort((a, b) => a.title.localeCompare(b.title)); break;
      default: result.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0) || a.display_order - b.display_order);
    }
    return result;
  }, [projects, activeCategory, search, sort]);

  return (
    <div className="explore-page">
      <div className="explore-header">
        <div className="eyebrow"><span className="eyebrow-line" /> acervo completo</div>
        <h1>Explorar projetos</h1>
        <p>Navegue por toda a coleção do lume. Filtre por área, busque por nome ou estúdio.</p>
      </div>
      <div className="toolbar">
        <div className="filter-list" role="tablist" aria-label="Filtrar por categoria">
          {categories.map((category) => (
            <button key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)}>{category}</button>
          ))}
        </div>
        <div className="toolbar-right">
          <div className="sort-box">
            <SlidersHorizontal size={15} />
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar por">
              {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </div>
          <label className="search-box">
            <Search size={17} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar projeto" aria-label="Buscar projeto" />
          </label>
        </div>
      </div>
      {filteredProjects.length > 0 ? (
        <div className="project-grid">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} onVote={onVote} navigate={navigate} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Search size={22} />
          <h3>Nenhum projeto encontrado</h3>
          <p>Tente outro termo ou escolha uma área diferente.</p>
        </div>
      )}
    </div>
  );
}
