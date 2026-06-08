# SVG Hub — Design Spec
**Data:** 2026-06-07

## Visão Geral

O SVG Hub é o maior agregador e mecanismo de busca de SVGs, oferecendo busca unificada em múltiplas bibliotecas de ícones e ilustrações. O objetivo é que qualquer SVG existente possa ser encontrado, visualizado, copiado e baixado em uma única experiência.

**Público-alvo:** desenvolvedores, designers, criadores de conteúdo.

---

## Stack

Idêntica ao projeto `ks-produtividade`:

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + TypeScript 5 |
| Estilo | Tailwind CSS 4 + CSS custom properties |
| Animação | Framer Motion 12 |
| Tema | next-themes 0.4.6 |
| Fonte | Geist (Google Fonts) |
| og:image | @vercel/og (geração de preview por SVG) |
| Deploy | Vercel (static + edge) |

Sem banco de dados externo no MVP. Sem bibliotecas de componentes de terceiros (shadcn, radix, headless-ui) — componentes 100% custom.

---

## Arquitetura: Static-First com API Route Search

### Princípio central

Dados de SVGs são processados **no build** a partir dos npm packages das bibliotecas. O resultado são arquivos JSON estáticos em `public/data/`. A busca é servida por uma API Route que lê esses JSONs. Toda a lógica de acesso a dados passa por uma camada de serviço abstraída — quando o projeto crescer para Supabase + Meilisearch, apenas a implementação interna dos serviços muda, sem impacto no frontend.

### Fluxo de dados

```
npm install simple-icons heroicons lucide-static ...
         ↓
scripts/build-index.ts  (executa via "prebuild": "tsx scripts/build-index.ts" no package.json)
         ↓
public/data/index.json          ← índice global (id, name, library, tags, category, style)
public/data/libraries.json      ← metadados das bibliotecas
public/data/[library].json      ← ícones por biblioteca
public/data/svg/[lib]/[name].json ← dado completo de cada SVG (inclui o markup)
         ↓
src/lib/icon-service.ts         ← camada de acesso (abstrai a fonte de dados)
         ↓
src/app/api/search/route.ts     ← busca server-side
src/app/[...pages]              ← páginas geradas estaticamente
```

### Bibliotecas do MVP (10 libs, ~35k SVGs)

| Biblioteca | npm package | Ícones aprox. | Cor |
|---|---|---|---|
| Simple Icons | `simple-icons` | 3.200 | #F97316 |
| Heroicons | `heroicons` | 600 (outline+solid) | #3B82F6 |
| Lucide | `lucide-static` | 1.500 | #10B981 |
| Tabler Icons | `@tabler/icons` | 5.300 | #F59E0B |
| Phosphor Icons | `@phosphor-icons/core` | 9.000 | #EC4899 |
| Bootstrap Icons | `bootstrap-icons` | 2.000 | #06B6D4 |
| Remix Icons | `remixicon` | 2.500 | #8B5CF6 |
| Feather | `feather-icons` | 300 | #6366F1 |
| Boxicons | `boxicons` | 1.600 | #14B8A6 |
| CSS.gg | `css.gg` | 700 | #84CC16 |

**Total MVP:** ~26.700 SVGs indexados.

---

## Estrutura de Pastas

```
svg-hub/
├── scripts/
│   └── build-index.ts          ← processa npm packages → JSON
├── public/
│   └── data/
│       ├── index.json
│       ├── libraries.json
│       ├── [library].json
│       └── svg/[library]/[name].json
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── page.tsx                     ← Home
│   │   ├── search/
│   │   │   └── page.tsx                 ← Resultados de busca
│   │   ├── browse/
│   │   │   ├── page.tsx                 ← Todas as categorias
│   │   │   └── [category]/
│   │   │       └── page.tsx             ← Categoria específica
│   │   ├── library/
│   │   │   └── [lib]/
│   │   │       └── page.tsx             ← Página da biblioteca
│   │   ├── svg/
│   │   │   └── [library]/
│   │   │       └── [name]/
│   │   │           └── page.tsx         ← Detalhe do SVG
│   │   ├── favorites/
│   │   │   └── page.tsx                 ← Favoritos (localStorage)
│   │   └── api/
│   │       └── search/
│   │           └── route.ts             ← API de busca
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Input.tsx
│   │   │   └── ThemeToggle.tsx
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   ├── search/
│   │   │   ├── SearchBar.tsx            ← barra principal + ⌘K modal
│   │   │   └── SearchModal.tsx          ← spotlight overlay
│   │   ├── icons/
│   │   │   ├── SvgGrid.tsx              ← grade de ícones
│   │   │   ├── SvgCard.tsx              ← card individual
│   │   │   ├── SvgDetail.tsx            ← painel direito da detail page
│   │   │   ├── SvgPreview.tsx           ← preview com controle de cor/tamanho
│   │   │   └── CopyPanel.tsx            ← botões de cópia
│   │   └── filters/
│   │       ├── FilterBar.tsx            ← barra de filtros
│   │       ├── LibraryFilter.tsx        ← pills de biblioteca
│   │       └── CategoryNav.tsx          ← navegação por categoria
│   ├── lib/
│   │   ├── icon-service.ts              ← abstração de acesso a dados
│   │   ├── search.ts                    ← lógica de busca/filtro
│   │   ├── clipboard.ts                 ← geração de snippets (JSX, Vue, Svelte)
│   │   ├── favorites.ts                 ← localStorage helpers
│   │   └── tokens.ts                    ← design tokens (igual ao ks-produtividade)
│   └── types/
│       └── svg-hub.ts                   ← tipos globais
```

---

## Páginas e Funcionalidades

### `/` — Home
- Navbar sticky com logo, links, botão ⌘K
- Hero com badge de contagem, título, subtítulo, search bar, stats (SVGs / Libs / Categorias)
- Grid de categorias populares (pills clicáveis)
- Strip de bibliotecas (filter pills com ponto colorido por lib)
- Barra de filtros de estilo (Outline / Filled / Duotone / Colorido)
- Grade infinita de SVGs com contador de resultados
- Geração estática + revalidação ISR a cada 24h

### `/search?q=...` — Busca
- Mesma grid da home, filtrada por query
- URL atualiza conforme o usuário digita (debounce 300ms)
- Filtros persistem na URL como query params

### `/browse` — Categorias
- Grid de todas as categorias com contagem de SVGs
- Navegação por letra (A-Z) ou por popularidade

### `/browse/[category]` — Categoria
- Grid de SVGs filtrada por categoria
- Mesmo sistema de filtros da home
- Gerada estaticamente via `generateStaticParams`

### `/library/[lib]` — Biblioteca
- Hero com logo da biblioteca, descrição, link oficial, licença
- Grid de todos os SVGs da biblioteca
- Filtro de estilo (outline/filled/etc. quando aplicável)
- Gerada estaticamente

### `/svg/[library]/[name]` — Detalhe
- Layout dois painéis (preview esquerda, info direita)
- Preview com glow, controle de tamanho (slider), paleta de cores
- Grid de ícones similares (mesma biblioteca, tags similares)
- Botões de cópia: SVG inline / JSX / React Component / Vue Component / Svelte Component
- Preview do código SVG com syntax highlight
- Botão de favoritar (localStorage) + compartilhar
- Download SVG
- Breadcrumb: Início / Biblioteca / Categoria / Nome
- Gerada estaticamente via `generateStaticParams`
- Metadata SEO completa (og:image com preview do SVG)

### `/favorites` — Favoritos
- SVGs salvos no localStorage
- Mesma grid das outras páginas
- Sem auth: dados ficam no browser

---

## Design System

### Visual: Dark Premium (Raycast/Linear)

Extende o padrão de CSS custom properties do `ks-produtividade`:

```css
:root {
  --surface: #0d1117;
  --surface-raised: #161b25;
  --surface-card: rgba(255,255,255,0.04);
  --surface-card-hover: rgba(124,58,237,0.10);
  --content: #f8fafc;
  --content-secondary: rgba(255,255,255,0.6);
  --content-muted: rgba(255,255,255,0.35);
  --line: rgba(255,255,255,0.07);
  --line-strong: rgba(255,255,255,0.13);
  /* Acento violeta/índigo */
  --brand: #7c3aed;
  --brand-light: #818cf8;
  --brand-soft: rgba(124,58,237,0.15);
  --brand-border: rgba(124,58,237,0.35);
  --brand-glow: rgba(124,58,237,0.3);
}
```

### Padrão de componente

Mesma estrutura do `ks-produtividade`: tipos literais para variantes, `cx()` para combinar classes, sem dependência de runtime externo.

### Animações

Framer Motion para:
- Entrada de cards no grid (stagger)
- Modal de busca (overlay + escala)
- Transições de página (opacity)
- Hover nos SVG cards (translateY -1px)

---

## Busca

### API Route: `GET /api/search`

Parâmetros: `q`, `library`, `category`, `style`, `page`, `limit`

O handler carrega `public/data/index.json` (uma vez, em memória via cache do Node), aplica filtros sequenciais e retorna resultados paginados (default: 48 por página).

Algoritmo de relevância:
1. Match exato no nome → score +10
2. Prefixo no nome → score +7
3. Match em tags → score +4
4. Fuzzy no nome (Levenshtein ≤ 2) → score +2

### ⌘K Spotlight
- Abre `SearchModal` com overlay escuro
- Input auto-focused
- Resultados aparecem em tempo real (debounce 200ms)
- Navegação por teclado (↑↓ Enter Esc)
- Mostra 8 resultados no modal, "Ver todos" leva para `/search?q=...`

---

## Geração de Snippets

`src/lib/clipboard.ts` expõe funções para cada formato:

```typescript
svgInline(svgMarkup: string): string
toJsx(svgMarkup: string, name: string): string
toReact(svgMarkup: string, name: string): string
toVue(svgMarkup: string, name: string): string
toSvelte(svgMarkup: string, name: string): string
```

Conversão JSX: substitui `class` → `className`, `stroke-width` → `strokeWidth`, etc. Componente React inclui props de `SVGProps<SVGSVGElement>` com `size` e `color`.

---

## Favoritos (localStorage)

`src/lib/favorites.ts`:
- `addFavorite(id: string): void`
- `removeFavorite(id: string): void`
- `isFavorite(id: string): boolean`
- `getFavorites(): string[]`

Armazena apenas o `id` (ex: `heroicons/home-outline`). A página `/favorites` resolve os dados completos via `icon-service.ts`.

---

## SEO

### Metadata por página

- **Home:** título genérico + description abrangente
- **`/svg/[lib]/[name]`:** `"[name] icon — [library] | SVG Hub"`, description com tags, og:image gerado via `@vercel/og` (preview do SVG em fundo escuro)
- **`/library/[lib]`:** `"[Library] icons — SVG Hub"` com contagem
- **`/browse/[category]`:** `"[Category] icons — SVG Hub"`

### Sitemap

`src/app/sitemap.ts` gera sitemap XML dinâmico com todas as ~27k páginas de SVG + categorias + bibliotecas.

### Robots
`public/robots.txt` permite indexação de tudo exceto `/api/`.

---

## Tipos Principais

```typescript
interface SvgIcon {
  id: string;              // "heroicons/home-outline"
  name: string;            // "home"
  library: LibraryId;      // "heroicons"
  style: IconStyle;        // "outline" | "filled" | "duotone" | "color" | "mono"
  categories: string[];    // ["interface", "navigation"]
  tags: string[];          // ["home", "house", "building"]
  markup: string;          // conteúdo SVG completo
  width: number;
  height: number;
  license: string;         // "MIT"
  version: string;         // "2.2.0"
}

interface Library {
  id: LibraryId;
  name: string;
  description: string;
  version: string;
  iconCount: number;
  license: string;
  url: string;
  color: string;           // cor do ponto identificador
}

interface SearchResult {
  icons: SvgIcon[];
  total: number;
  page: number;
  totalPages: number;
}
```

---

## Roadmap Pós-MVP

| Fase | O que entra |
|---|---|
| 2 | Auth (NextAuth) + favoritos/coleções em nuvem (Supabase) |
| 2 | Meilisearch para busca semântica em milhões de SVGs |
| 2 | SVG Repo (500k+ SVGs via scraping/API) |
| 3 | Edição de cor inline, recoloração automática |
| 3 | Exportação em múltiplos formatos (PNG, WebP, Lottie) |
| 4 | Busca por IA / geração de SVG por prompt |
| 4 | Marketplace de coleções públicas |
