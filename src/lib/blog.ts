// Posts do blog: arquivos Markdown em src/content/blog/<slug>.md (o nome do arquivo vira a URL /blog/<slug>).
// Frontmatter: title, description, date (AAAA-MM-DD), image (URL do CDN), imageAlt, category e, opcional,
// draft: true (rascunho: aparece no `npm run dev`, mas fica fora do build, da listagem e do sitemap) e
// publishAt (agendamento: o post só entra no build feito a partir desse instante; antes disso fica fora da
// listagem e do sitemap, como um rascunho). O site é estático, então o post só aparece quando um novo build
// roda depois do horário: é preciso disparar esse build na data (um push no main). Exemplo de workflow que faz
// isso sozinho: .github/workflows/publicar-post-agendado.yml no commit b2f2b7c.
export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  image: string;
  imageAlt: string;
  category: string;
  draft: boolean;
  publishAt?: string;
  Content: any;
}

/** Post agendado: `publishAt` (ISO com fuso, ex.: 2026-12-18T10:00:00-03:00) ainda no futuro no momento do build. */
function agendado(publishAt?: string) {
  if (!publishAt) return false;
  const quando = Date.parse(publishAt);
  return Number.isFinite(quando) && Date.now() < quando;
}

const modulos = import.meta.glob<any>('../content/blog/*.md', { eager: true });

export function getPosts(): Post[] {
  return Object.entries(modulos)
    .map(([caminho, m]) => ({
      slug: caminho.split('/').pop()!.replace(/\.md$/, ''),
      title: m.frontmatter.title,
      description: m.frontmatter.description,
      date: String(m.frontmatter.date).slice(0, 10),
      image: m.frontmatter.image,
      imageAlt: m.frontmatter.imageAlt ?? '',
      category: m.frontmatter.category ?? 'Blog',
      draft: m.frontmatter.draft === true,
      publishAt: m.frontmatter.publishAt ? String(m.frontmatter.publishAt) : undefined,
      Content: m.Content,
    }))
    .filter((p) => import.meta.env.DEV || (!p.draft && !agendado(p.publishAt)))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Partes da data para o selo do card ("23" + "nov") e para o texto ("23 de novembro de 2026"). */
export function formatarData(iso: string) {
  const d = new Date(iso + 'T12:00:00');
  return {
    dia: String(d.getDate()).padStart(2, '0'),
    mes: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
    extenso: d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }),
  };
}

/** srcset responsivo pelo redimensionador do CDN (/api/public/resize/<largura>/clients/...). */
export function srcsetCdn(url: string, larguras = [400, 800]) {
  if (!url.includes('media.dmove.com.br/clients/')) return undefined;
  return larguras
    .map((w) => `${url.replace('/clients/', `/api/public/resize/${w}/clients/`)} ${w}w`)
    .concat(`${url} 1200w`)
    .join(', ');
}
