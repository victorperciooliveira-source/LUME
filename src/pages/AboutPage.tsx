import { ArrowUpRight, Compass, Heart, Layers3, Sparkles } from 'lucide-react';
import type { Route } from '@/lib/router';
import { routeHash } from '@/lib/router';

type Props = { navigate: (route: Route) => void };

const values = [
  { icon: Compass, title: 'Curadoria com critério', text: 'Selecionamos projetos que propõem algo — não apenas seguem tendências.' },
  { icon: Heart, title: 'Comunidade ativa', text: 'Visitantes votam e enviam projetos. O lume é construído por quem participa.' },
  { icon: Layers3, title: 'Múltiplas disciplinas', text: 'Arquitetura, branding, editorial, produto, digital e social. Tudo converge.' },
  { icon: Sparkles, title: 'Beleza com propósito', text: 'Acreditamos que estética e consciência não são excludentes.' },
];

const steps = [
  { number: '01', title: 'Explorar', text: 'Navegue pela coleção filtrando por área ou buscando por estúdio.' },
  { number: '02', title: 'Descobrir', text: 'Abra a ficha de cada projeto para ver descrição, tags e referências.' },
  { number: '03', title: 'Votar', text: 'Apoie os projetos que mais te tocam com um voto da comunidade.' },
  { number: '04', title: 'Enviar', text: 'Tem um projeto? Compartilhe com o lume e faça parte da coleção.' },
];

export function AboutPage({ navigate }: Props) {
  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="eyebrow"><span className="eyebrow-line" /> manifesto lume</div>
        <h1>Projetos que <em>deixam marca.</em></h1>
        <p>O lume nasceu de uma convicção simples: que projetos bons não apenas ocupam espaço — eles abrem espaço. Para conversas, para mudanças, para outros modos de fazer.</p>
      </section>

      <section className="values-grid">
        {values.map((value) => (
          <div className="value-card" key={value.title}>
            <div className="value-icon"><value.icon size={22} /></div>
            <h3>{value.title}</h3>
            <p>{value.text}</p>
          </div>
        ))}
      </section>

      <section className="how-it-works">
        <div className="section-heading">
          <div><div className="eyebrow"><span className="eyebrow-line" /> como funciona</div><h2>Quatro passos simples</h2></div>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <div className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="quote-section">
        <div className="quote-mark">"</div>
        <blockquote>Projetos bons não ocupam espaço.<br /><em>Eles abrem espaço.</em></blockquote>
        <div className="quote-author"><span /> lume, plataforma de ideias independentes</div>
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <div className="eyebrow"><span className="eyebrow-line" /> faça parte</div>
          <h2>Comece a explorar<br />ou envie seu projeto.</h2>
          <div className="cta-buttons">
            <button className="cta-button" onClick={() => navigate({ name: 'explore' })}>Explorar projetos <ArrowUpRight size={18} /></button>
            <a className="cta-secondary" href={routeHash({ name: 'submit' })} onClick={(e) => { e.preventDefault(); navigate({ name: 'submit' }); }}>Enviar projeto</a>
          </div>
        </div>
      </section>
    </div>
  );
}
