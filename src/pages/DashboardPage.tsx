import { useMemo } from 'react';
import { ArrowUpRight, Clock3, Inbox, Loader2, Plus, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import type { Route } from '@/lib/router';
import { routeHash } from '@/lib/router';
import { useSubmissions } from '@/hooks/useSubmissions';
import type { AuthUser } from '@/lib/supabase';

type Props = {
  user: AuthUser;
  navigate: (route: Route) => void;
};

const statusConfig: Record<string, { label: string; icon: typeof CheckCircle2; class: string }> = {
  pending: { label: 'Em análise', icon: Clock3, class: 'status-pending' },
  approved: { label: 'Aprovado', icon: CheckCircle2, class: 'status-approved' },
  rejected: { label: 'Recusado', icon: XCircle, class: 'status-rejected' },
};

export function DashboardPage({ user, navigate }: Props) {
  const { submissions, loading, error, deleteSubmission } = useSubmissions(user.id);

  const stats = useMemo(() => {
    const pending = submissions.filter((s) => s.status === 'pending').length;
    const approved = submissions.filter((s) => s.status === 'approved').length;
    const rejected = submissions.filter((s) => s.status === 'rejected').length;
    return { total: submissions.length, pending, approved, rejected };
  }, [submissions]);

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> painel do criador</div>
          <h1>Olá, {user.display_name || user.email.split('@')[0]}</h1>
          <p>Gerencie seus projetos enviados e acompanhe o status de cada um.</p>
        </div>
        <button className="cta-button" onClick={() => navigate({ name: 'submit' })}>
          <Plus size={17} /> Novo projeto
        </button>
      </div>

      <div className="dashboard-stats">
        <div className="dash-stat">
          <strong>{stats.total}</strong>
          <span>total de envios</span>
        </div>
        <div className="dash-stat">
          <strong>{stats.pending}</strong>
          <span>em análise</span>
        </div>
        <div className="dash-stat">
          <strong>{stats.approved}</strong>
          <span>aprovados</span>
        </div>
        <div className="dash-stat">
          <strong>{stats.rejected}</strong>
          <span>recusados</span>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="dashboard-section-head">
          <h2>Meus projetos enviados</h2>
        </div>

        {loading ? (
          <div className="dash-loading"><Loader2 size={24} className="spin" /></div>
        ) : error ? (
          <div className="dash-error">{error}</div>
        ) : submissions.length === 0 ? (
          <div className="dash-empty">
            <Inbox size={36} />
            <h3>Nenhum projeto enviado ainda</h3>
            <p>Que tal compartilhar seu primeiro projeto com o lume?</p>
            <button className="cta-button" onClick={() => navigate({ name: 'submit' })}>
              Enviar projeto <ArrowUpRight size={16} />
            </button>
          </div>
        ) : (
          <div className="submission-list">
            {submissions.map((submission) => {
              const status = statusConfig[submission.status] ?? statusConfig.pending;
              const StatusIcon = status.icon;
              return (
                <div className="submission-row" key={submission.id}>
                  <div className="submission-thumb">
                    {submission.image_url ? (
                      <img src={submission.image_url} alt={submission.title} />
                    ) : (
                      <div className="submission-no-img"><Inbox size={20} /></div>
                    )}
                  </div>
                  <div className="submission-info">
                    <h3>{submission.title}</h3>
                    <p>{submission.studio} · {submission.category}</p>
                    <span className={`submission-status ${status.class}`}>
                      <StatusIcon size={13} /> {status.label}
                    </span>
                  </div>
                  <div className="submission-actions">
                    <button
                      className="delete-submission"
                      onClick={() => deleteSubmission(submission.id)}
                      aria-label="Excluir envio"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="dashboard-footer-cta">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> quer explorar?</div>
          <h2>Descubra outros projetos<br />da comunidade lume.</h2>
        </div>
        <a className="cta-secondary" href={routeHash({ name: 'explore' })} onClick={(e) => { e.preventDefault(); navigate({ name: 'explore' }); }}>
          Explorar projetos <ArrowUpRight size={17} />
        </a>
      </div>
    </div>
  );
}
