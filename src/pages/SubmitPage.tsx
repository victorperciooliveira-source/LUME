import { useState } from 'react';
import { ArrowUpRight, Check, Image as ImageIcon, Loader2, Send } from 'lucide-react';
import type { Route } from '@/lib/router';
import { useSubmissions } from '@/hooks/useSubmissions';
import type { AuthUser } from '@/lib/supabase';

const categories = ['Arquitetura', 'Branding', 'Editorial', 'Produto', 'Digital', 'Social'];

type Props = {
  navigate: (route: Route) => void;
  user: AuthUser;
};

export function SubmitPage({ navigate, user }: Props) {
  const { submitProject } = useSubmissions(user.id);
  const [form, setForm] = useState({
    title: '', category: 'Arquitetura', studio: '', description: '', image_url: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const update = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setErrorMessage('');
    try {
      await submitProject({
        title: form.title,
        category: form.category,
        studio: form.studio,
        description: form.description,
        image_url: form.image_url || null,
        submitter_name: user.display_name || user.email.split('@')[0],
        submitter_email: user.email,
      });
      setStatus('success');
      setForm({ title: '', category: 'Arquitetura', studio: '', description: '', image_url: '' });
    } catch (err) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'Erro ao enviar projeto');
    }
  };

  if (status === 'success') {
    return (
      <div className="submit-page">
        <div className="submit-success">
          <div className="success-icon"><Check size={32} /></div>
          <h1>Projeto enviado!</h1>
          <p>Obrigado por compartilhar. Nosso time vai revisar sua submissão e entrar em contato.</p>
          <div className="success-actions">
            <button className="cta-button" onClick={() => navigate({ name: 'dashboard' })}>Ir para meu painel <ArrowUpRight size={16} /></button>
            <button className="link-button" onClick={() => setStatus('idle')}>Enviar outro projeto</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="submit-page">
      <div className="submit-header">
        <div className="eyebrow"><span className="eyebrow-line" /> participação aberta</div>
        <h1>Envie seu projeto</h1>
        <p>Compartilhe seu trabalho com a comunidade do lume. Preencha a ficha abaixo — quanto mais detalhes, melhor.</p>
      </div>
      <form className="submit-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label className="form-field">
            <span>Título do projeto *</span>
            <input value={form.title} onChange={(e) => update('title', e.target.value)} required placeholder="Ex: Casa Brisa" />
          </label>
          <label className="form-field">
            <span>Categoria *</span>
            <select value={form.category} onChange={(e) => update('category', e.target.value)}>
              {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </label>
        </div>
        <label className="form-field">
          <span>Estúdio / Autor *</span>
          <input value={form.studio} onChange={(e) => update('studio', e.target.value)} required placeholder="Ex: Ateliê Norte" />
        </label>
        <label className="form-field">
          <span>Descrição *</span>
          <textarea value={form.description} onChange={(e) => update('description', e.target.value)} required rows={4} placeholder="Conte a história do projeto, sua motivação e o que ele propõe." />
        </label>
        <label className="form-field">
          <span>URL da imagem</span>
          <div className="image-input">
            <ImageIcon size={18} />
            <input value={form.image_url} onChange={(e) => update('image_url', e.target.value)} placeholder="https://..." type="url" />
          </div>
          <small>Uma imagem representativa do projeto (link direto).</small>
        </label>
        {status === 'error' && <div className="form-error">{errorMessage}</div>}
        <button type="submit" className="submit-button" disabled={status === 'submitting'}>
          {status === 'submitting' ? <><Loader2 size={18} className="spin" /> Enviando...</> : <><Send size={17} /> Enviar projeto</>}
        </button>
      </form>
    </div>
  );
}
