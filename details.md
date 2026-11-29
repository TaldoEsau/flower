# Implementação do Módulo de Poemas — Projeto `flower`

Este documento contém:
1. **Prompt Completo de Implementação** (pronto para uso em agentes de código como Claude Code, Cursor ou Google Antigravity IDE).
2. **Arquitetura e Estrutura de Arquivos** (Next.js App Router + TypeScript).
3. **Código-Fonte Completo** (tipos, autores famosos da PoetryDB, base curada de poemas brasileiros da Valinor, cliente PoetryDB, rotas de API de busca e tradução via OpenRouter e componente React).

---

## Parte 1 — Prompt de Implementação para Agente / IDE

```markdown
Implemente no projeto **flower** (`[https://github.com/TaldoEsau/flower.git](https://github.com/TaldoEsau/flower.git)` — aplicação de presentes programados com entregas digitais, animações/3D/AR e envio por e-mail/assinatura) um módulo completo de **Seleção, Leitura e Tradução de Poemas** integrando a **PoetryDB API** e a coleção curada de **poemas de amor da literatura brasileira** extraída de `[https://www.valinor.com.br/forum/topico/os-15-maiores-poemas-de-amor-da-literatura-brasileira.158201/](https://www.valinor.com.br/forum/topico/os-15-maiores-poemas-de-amor-da-literatura-brasileira.158201/)`.

### Requisitos Funcionais
1. **Fonte em Inglês via PoetryDB (`[https://poetrydb.org](https://poetrydb.org)`):**
   - Permitir pesquisar poemas digitando o nome de um **autor** (ex.: `William Shakespeare`, `Emily Dickinson`, `Edgar Allan Poe`).
   - Exibir uma barra/lista com **autores mais conhecidos** (`William Shakespeare`, `Emily Dickinson`, `Edgar Allan Poe`, `Walt Whitman`, `John Keats`, `Lord Byron`, `Percy Bysshe Shelley`, `Robert Frost`, `Alfred Lord Tennyson`, `Elizabeth Barrett Browning`, `Oscar Wilde`, `Christina Rossetti`). Ao clicar em um autor conhecido, a busca deve ser disparada automaticamente e exibir os poemas encontrados.
   - Mostrar os poemas completos com **título**, **autor** e **versos** preservando as quebras de linha originais.

2. **Tradução Opcional de Poemas em Inglês (Inglês ↔ Português):**
   - Para poemas vindos da PoetryDB (em inglês), o usuário deve ter um botão para **traduzir para o português** sob demanda.
   - A tradução deve manter a estrutura verso a verso (`translatedLines` com o mesmo número de linhas do poema original) e cachear o resultado no estado local para não repetir requisições.
   - O usuário também pode escolher **deixar/manter o poema em inglês** ou alternar livremente entre **Inglês original** e **Português traduzido** antes e depois de anexar ao presente.

3. **Fonte em Português — Clássicos Brasileiros (Valinor):**
   - Disponibilizar uma aba com os poemas brasileiros selecionados do tópico *"Os 15 maiores poemas de amor da literatura brasileira"* do Fórum Valinor (`valinor.com.br`), permitindo filtrar por autor ou título.

4. **Integração com o Presente Programado:**
   - Permitir ao usuário selecionar um poema (em inglês original, em inglês traduzido para português ou brasileiro) e anexá-lo ao fluxo de criação/agendamento do presente.
   - Persistir no payload/banco do presente: `source` (`'poetrydb' | 'brazilian_curated'`), `language` (`'en' | 'pt'`), `title`, `author`, `lines`, `translatedTitle` (opcional), `translatedLines` (opcional) e `displayLanguage` (`'en' | 'pt'`), permitindo que o destinatário leia no idioma escolhido (e alterne entre original e traduzido quando houver tradução).

### Critérios de Aceite
- Buscar um autor na PoetryDB (ex.: `William Shakespeare`) retorna poemas reais com versos formatados.
- Clicar em um chip de autor famoso executa a busca imediatamente.
- Clicar em traduzir converte o poema em inglês para português mantendo a estrutura de versos, e clicar para voltar ao inglês restaura o texto original.
- A aba de poemas brasileiros exibe os poemas do tópico da Valinor com filtro por autor/título.
- Ao anexar um poema ao presente programado, todos os metadados e versos (originais e traduzidos) são salvos corretamente.
Parte 2 — Estrutura de Arquivos Sugerida
Plaintext
src/
├── types/
│   └── poems.ts
├── data/
│   ├── famousAuthors.ts
│   └── brazilianLovePoems.ts
├── lib/
│   └── poetryDbClient.ts
├── app/
│   └── api/
│       └── poems/
│           ├── route.ts
│           └── translate/
│               └── route.ts
└── components/
    └── poems/
        └── PoemSelector.tsx
Parte 3 — Implementação Técnica Completa
1. Variáveis de Ambiente (.env.local)
Snippet de código
OPENROUTER_API_KEY=sua_chave_openrouter
POEM_TRANSLATOR_MODEL=google/gemma-4-26b-a4b-it:free
2. Tipagem (src/types/poems.ts)
TypeScript
export type PoemSource = 'poetrydb' | 'brazilian_curated';
export type PoemLanguage = 'en' | 'pt';

export interface PoemItem {
  id: string;
  source: PoemSource;
  language: PoemLanguage;
  title: string;
  author: string;
  lines: string[];
  translatedTitle?: string;
  translatedLines?: string[];
  note?: string;
}

export interface SelectedGiftPoem extends PoemItem {
  displayLanguage: PoemLanguage;
}

export interface PoetryDbRawResponse {
  title: string;
  author: string;
  lines: string[];
  linecount: string;
}
3. Autores Mais Conhecidos da PoetryDB (src/data/famousAuthors.ts)
TypeScript
export const FAMOUS_POETRYDB_AUTHORS: string[] = [
  'William Shakespeare',
  'Emily Dickinson',
  'Edgar Allan Poe',
  'Walt Whitman',
  'John Keats',
  'Lord Byron',
  'Percy Bysshe Shelley',
  'Robert Frost',
  'Alfred Lord Tennyson',
  'Elizabeth Barrett Browning',
  'Oscar Wilde',
  'Christina Rossetti',
];
4. Base de Poemas Brasileiros — Valinor (src/data/brazilianLovePoems.ts)
TypeScript
import { PoemItem } from '@/types/poems';

export const BRAZILIAN_LOVE_POEMS: PoemItem[] = [
  {
    id: 'br-valinor-1',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Soneto do amor total',
    author: 'Vinícius de Moraes',
    lines: [
      'Amo-te tanto, meu amor… não cante',
      'O humano coração com mais verdade…',
      'Amo-te como amigo e como amante',
      'Numa sempre diversa realidade',
      'Amo-te afim, de um calmo amor prestante,',
      'E te amo além, presente na saudade.',
      'Amo-te, enfim, com grande liberdade',
      'Dentro da eternidade e a cada instante.',
      'Amo-te como um bicho, simplesmente,',
      'De um amor sem mistério e sem virtude',
      'Com um desejo maciço e permanente.',
      'E de te amar assim muito e amiúde,',
      'É que um dia em teu corpo de repente',
      'Hei de morrer de amar mais do que pude.',
    ],
  },
  {
    id: 'br-valinor-2',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Tenta-me de novo',
    author: 'Hilda Hilst',
    lines: [
      'E por que haverias de querer minha alma',
      'Na tua cama?',
      'Disse palavras líquidas, deleitosas, ásperas',
      'Obscenas, porque era assim que gostávamos.',
      'Mas não menti gozo prazer lascívia',
      'Nem omiti que a alma está além, buscando',
      'Aquele Outro. E te repito: por que haverias',
      'De querer minha alma na tua cama?',
      'Jubila-te da memória de coitos e acertos.',
      'Ou tenta-me de novo. Obriga-me.',
    ],
  },
  {
    id: 'br-valinor-3',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Canção',
    author: 'Cecília Meireles',
    lines: [
      'Não te fies do tempo nem da eternidade,',
      'que as nuvens me puxam pelos vestidos',
      'que os ventos me arrastam contra o meu desejo!',
      'Apressa-te, amor, que amanhã eu morro,',
      'que amanhã morro e não te vejo!',
      'Não demores tão longe, em lugar tão secreto,',
      'nácar de silêncio que o mar comprime,',
      'o lábio, limite do instante absoluto!',
      'Apressa-te, amor, que amanhã eu morro,',
      'que amanhã eu morro e não te escuto!',
      'Aparece-me agora, que ainda reconheço',
      'a anêmona aberta na tua face',
      'e em redor dos muros o vento inimigo…',
      'Apressa-te, amor, que amanhã eu morro,',
      'que amanhã eu morro e não te digo…',
    ],
  },
  {
    id: 'br-valinor-4',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'As sem-razões do amor',
    author: 'Carlos Drummond de Andrade',
    lines: [
      'Eu te amo porque te amo.',
      'Não precisas ser amante,',
      'e nem sempre sabes sê-lo.',
      'Eu te amo porque te amo.',
      'Amor é estado de graça',
      'e com amor não se paga.',
      'Amor é dado de graça,',
      'é semeado no vento,',
      'na cachoeira, no eclipse.',
      'Amor foge a dicionários',
      'e a regulamentos vários.',
      'Eu te amo porque não amo',
      'bastante ou de mais a mim.',
      'Porque amor não se troca,',
      'não se conjuga nem se ama.',
      'Porque amor é amor a nada,',
      'feliz e forte em si mesmo.',
      'Amor é primo da morte,',
      'e da morte vencedor,',
      'por mais que o matem (e matam)',
      'a cada instante de amor.',
    ],
  },
  {
    id: 'br-valinor-5',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'XXX',
    author: 'Olavo Bilac',
    lines: [
      'Ao coração que sofre, separado',
      'Do teu, no exílio em que a chorar me vejo,',
      'Não basta o afeto simples e sagrado',
      'Com que das desventuras me protejo.',
      'Não me basta saber que sou amado,',
      'Nem só desejo o teu amor: desejo',
      'Ter nos braços teu corpo delicado,',
      'Ter na boca a doçura de teu beijo.',
      'E as justas ambições que me consomem',
      'Não me envergonham: pois maior baixeza',
      'Não há que a terra pelo céu trocar;',
      'E mais eleva o coração de um homem',
      'Ser de homem sempre e, na maior pureza,',
      'Ficar na terra e humanamente amar.',
    ],
  },
  {
    id: 'br-valinor-6',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Futuros amantes',
    author: 'Chico Buarque',
    lines: [
      'Não se afobe, não',
      'Que nada é pra já',
      'O amor não tem pressa',
      'Ele pode esperar em silêncio',
      'Num fundo de armário',
      'Na posta-restante',
      'Milênios, milênios',
      'No ar',
      'E quem sabe, então',
      'O Rio será',
      'Alguma cidade submersa',
      'Os escafandristas virão',
      'Explorar sua casa',
      'Seu quarto, suas coisas',
      'Sua alma, desvãos',
      'Sábios em vão',
      'Tentarão decifrar',
      'O eco de antigas palavras',
      'Fragmentos de cartas, poemas',
      'Mentiras, retratos',
      'Vestígios de estranha civilização',
      'Não se afobe, não',
      'Que nada é pra já',
      'Amores serão sempre amáveis',
      'Futuros amantes, quiçá',
      'Se amarão sem saber',
      'Com o amor que eu um dia',
      'Deixei pra você',
    ],
  },
  {
    id: 'br-valinor-7',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Meu destino',
    author: 'Cora Coralina',
    lines: [
      'Nas palmas de tuas mãos',
      'leio as linhas da minha vida.',
      'Linhas cruzadas, sinuosas,',
      'interferindo no teu destino.',
      'Não te procurei, não me procurastes –',
      'íamos sozinhos por estradas diferentes.',
      'Indiferentes, cruzamos',
      'Passavas com o fardo da vida…',
      'Corri ao teu encontro.',
      'Sorri. Falamos.',
      'Esse dia foi marcado',
      'com a pedra branca',
      'da cabeça de um peixe.',
      'E, desde então, caminhamos',
      'juntos pela vida…',
    ],
  },
  {
    id: 'br-valinor-8',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Teresa',
    author: 'Manuel Bandeira',
    lines: [
      'A primeira vez que vi Teresa',
      'Achei que ela tinha pernas estúpidas',
      'Achei também que a cara parecia uma perna',
      'Quando vi Teresa de novo',
      'Achei que os olhos eram muito mais velhos que o resto do corpo',
      '(Os olhos nasceram e ficaram dez anos esperando que o resto do corpo nascesse)',
      'Da terceira vez não vi mais nada',
      'Os céus se misturaram com a terra',
      'E o espírito de Deus voltou a se mover sobre a face das águas.',
    ],
  },
  {
    id: 'br-valinor-9',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Bilhete',
    author: 'Mario Quintana',
    lines: [
      'Se tu me amas, ama-me baixinho',
      'Não o grites de cima dos telhados',
      'Deixa em paz os passarinhos',
      'Deixa em paz a mim!',
      'Se me queres,',
      'enfim,',
      'tem de ser bem devagarinho, Amada,',
      'que a vida é breve, e o amor mais breve ainda…',
    ],
  },
  {
    id: 'br-valinor-10',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Amar você é coisa de minutos…',
    author: 'Paulo Leminski',
    lines: [
      'Amar você é coisa de minutos',
      'A morte é menos que teu beijo',
      'Tão bom ser teu que sou',
      'Eu a teus pés derramado',
      'Pouco resta do que fui',
      'De ti depende ser bom ou ruim',
      'Serei o que achares conveniente',
      'Serei para ti mais que um cão',
      'Uma sombra que te aquece',
      'Um deus que não esquece',
      'Um servo que não diz não',
      'Morto teu pai serei teu irmão',
      'Direi os versos que quiseres',
      'Esquecerei todas as mulheres',
      'Serei tanto e tudo e todos',
      'Vais ter nojo de eu ser isso',
      'E estarei a teu serviço',
      'Enquanto durar meu corpo',
      'Enquanto me correr nas veias',
      'O rio vermelho que se inflama',
      'Ao ver teu rosto feito tocha',
      'Serei teu rei teu pão tua coisa tua rocha',
      'Sim, eu estarei aqui',
    ],
  },
  {
    id: 'br-valinor-11',
    source: 'brazilian_curated',
    language: 'pt',
    title: 'Amor (trecho inicial)',
    author: 'Álvares de Azevedo',
    note: 'Trecho inicial exibido na postagem de referência.',
    lines: [
      'Amemos! Quero de amor',
      'Viver no teu coração!',
      'Sofrer e amar essa dor',
      'Que desmaia de paixão!',
      "Na tu'alma, em teus encantos",
      'E na tua palidez',
      'E nos teus ardentes prantos',
      'Suspirar de languidez!',
      'Quero em teus lábio beber',
      'Os teus amores do céu,',
      'Quero em teu seio morrer',
      'No enlevo do seio teu!',
      "Quero viver d'esperança,",
      'Quero tremer e sentir!',
      'Na tua cheirosa trança',
      'Quero sonhar e dormir!',
      'Vem, anjo, minha donzela,',
      "Minha'alma, meu coração!",
      'Que noite, que noite bela!',
      'Como é doce a viração!',
      'E entre os suspiros do vento',
      'Da noite ao mole frescor,',
      'Quero viver um momento,…',
    ],
  },
];
5. Cliente da PoetryDB (src/lib/poetryDbClient.ts)
TypeScript
import { PoemItem, PoetryDbRawResponse } from '@/types/poems';

const POETRYDB_BASE_URL = '[https://poetrydb.org](https://poetrydb.org)';

function slugifyId(author: string, title: string, index: number): string {
  return `pdb-${author}-${title}-${index}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function searchPoemsByAuthor(author: string): Promise<PoemItem[]> {
  const trimmed = author.trim();
  if (!trimmed) return [];

  const encodedAuthor = encodeURIComponent(trimmed);
  const url = `${POETRYDB_BASE_URL}/author/${encodedAuthor}`;

  const response = await fetch(url, {
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    return [];
  }

  const data: PoetryDbRawResponse[] | { status: number; reason: string } =
    await response.json();

  if (!Array.isArray(data)) {
    return [];
  }

  return data.map((item, idx) => ({
    id: slugifyId(item.author, item.title, idx),
    source: 'poetrydb',
    language: 'en',
    title: item.title,
    author: item.author,
    lines: item.lines,
  }));
}
6. Rota de Busca Unificada (src/app/api/poems/route.ts)
TypeScript
import { NextRequest, NextResponse } from 'next/server';
import { searchPoemsByAuthor } from '@/lib/poetryDbClient';
import { BRAZILIAN_LOVE_POEMS } from '@/data/brazilianLovePoems';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const source = searchParams.get('source') || 'poetrydb';
  const query = (searchParams.get('q') || '').trim();

  if (source === 'brazilian_curated') {
    const filtered = query
      ? BRAZILIAN_LOVE_POEMS.filter(
          (poem) =>
            poem.author.toLowerCase().includes(query.toLowerCase()) ||
            poem.title.toLowerCase().includes(query.toLowerCase())
        )
      : BRAZILIAN_LOVE_POEMS;

    return NextResponse.json({ poems: filtered });
  }

  if (!query) {
    return NextResponse.json({ poems: [] });
  }

  const poems = await searchPoemsByAuthor(query);
  return NextResponse.json({ poems });
}
7. Rota de Tradução (src/app/api/poems/translate/route.ts)
TypeScript
import { NextRequest, NextResponse } from 'next/server';

interface TranslateRequestBody {
  title: string;
  lines: string[];
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as TranslateRequestBody;

    if (!body.title || !Array.isArray(body.lines) || body.lines.length === 0) {
      return NextResponse.json(
        { error: 'Título e versos são obrigatórios para tradução.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OPENROUTER_API_KEY não configurada no servidor.' },
        { status: 500 }
      );
    }

    const prompt = [
      'Traduza o poema a seguir do inglês para o português do Brasil mantendo o tom poético e a correspondência exata de linhas.',
      'Responda APENAS com um JSON válido no formato: {"translatedTitle":"...","translatedLines":["..."]}.',
      `translatedLines DEVE ter exatamente ${body.lines.length} elementos, na mesma ordem, preservando linhas vazias como "".`,
      JSON.stringify({ title: body.title, lines: body.lines }),
    ].join('\n');

    const res = await fetch('[https://openrouter.ai/api/v1/chat/completions](https://openrouter.ai/api/v1/chat/completions)', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.POEM_TRANSLATOR_MODEL || 'google/gemma-4-26b-a4b-it:free',
        temperature: 0.3,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Você é um tradutor literário especializado em poesia. Retorne apenas JSON válido.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Falha ao comunicar com o provedor de tradução.' },
        { status: 502 }
      );
    }

    const completion = await res.json();
    const rawContent: string | undefined =
      completion?.choices?.[0]?.message?.content;

    if (!rawContent) {
      return NextResponse.json(
        { error: 'Resposta vazia do modelo de tradução.' },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawContent) as {
      translatedTitle: string;
      translatedLines: string[];
    };

    if (
      !parsed.translatedTitle ||
      !Array.isArray(parsed.translatedLines) ||
      parsed.translatedLines.length === 0
    ) {
      return NextResponse.json(
        { error: 'Formato inválido retornado pela tradução.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      translatedTitle: parsed.translatedTitle,
      translatedLines: parsed.translatedLines,
    });
  } catch (err) {
    console.error('Erro ao traduzir poema:', err);
    return NextResponse.json(
      { error: 'Erro interno ao traduzir o poema.' },
      { status: 500 }
    );
  }
}
8. Componente React (src/components/poems/PoemSelector.tsx)
TypeScript
'use client';

import React, { useEffect, useState } from 'react';
import { FAMOUS_POETRYDB_AUTHORS } from '@/data/famousAuthors';
import { PoemItem, PoemLanguage, SelectedGiftPoem } from '@/types/poems';

interface PoemSelectorProps {
  onSelectPoem: (poem: SelectedGiftPoem) => void;
  selectedPoemId?: string;
}

export function PoemSelector({ onSelectPoem, selectedPoemId }: PoemSelectorProps) {
  const [activeTab, setActiveTab] = useState<'poetrydb' | 'brazilian_curated'>('brazilian_curated');
  const [query, setQuery] = useState('');
  const [poems, setPoems] = useState<PoemItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activePoem, setActivePoem] = useState<PoemItem null |>(null);
  const [displayLang, setDisplayLang] = useState<PoemLanguage>('pt');
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  async function fetchPoems(source: 'poetrydb' | 'brazilian_curated', searchQuery: string) {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ source, q: searchQuery });
      const res = await fetch(`/api/poems?${params.toString()}`);
      if (!res.ok) throw new Error('Erro ao carregar poemas.');
      const data = await res.json();
      setPoems(data.poems || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado.');
      setPoems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activeTab === 'brazilian_curated') {
      fetchPoems('brazilian_curated', query);
    } else if (query.trim()) {
      fetchPoems('poetrydb', query);
    } else {
      setPoems([]);
    }
  }, [activeTab]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    fetchPoems(activeTab, query);
  }

  function handleSelectFamousAuthor(author: string) {
    setQuery(author);
    fetchPoems('poetrydb', author);
  }

  function handleOpenPoem(poem: PoemItem) {
    setActivePoem(poem);
    setDisplayLang(poem.language);
  }

  async function handleTranslateToPt() {
    if (!activePoem || activePoem.language === 'pt') return;

    if (activePoem.translatedLines && activePoem.translatedTitle) {
      setDisplayLang('pt');
      return;
    }

    setTranslatingId(activePoem.id);
    setError(null);
    try {
      const res = await fetch('/api/poems/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activePoem.title,
          lines: activePoem.lines,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Não foi possível traduzir o poema.');
      }

      const updated: PoemItem = {
        ...activePoem,
        translatedTitle: data.translatedTitle,
        translatedLines: data.translatedLines,
      };

      setActivePoem(updated);
      setPoems((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setDisplayLang('pt');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao traduzir.');
    } finally {
      setTranslatingId(null);
    }
  }

  function handleConfirmAttach() {
    if (!activePoem) return;
    onSelectPoem({
      ...activePoem,
      displayLanguage: displayLang,
    });
  }

  const shownTitle =
    activePoem && displayLang === 'pt' && activePoem.translatedTitle
      ? activePoem.translatedTitle
      : activePoem?.title;

  const shownLines =
    activePoem && displayLang === 'pt' && activePoem.translatedLines
      ? activePoem.translatedLines
      : activePoem?.lines;

  return (
    <div className="space-y-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
      {/* Abas */}
      <div className="flex gap-2 border-b border-neutral-200 pb-2">
        <button
          type="button"
          onClick={() => {
            setActiveTab('brazilian_curated');
            setQuery('');
            setActivePoem(null);
          }}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            activeTab === 'brazilian_curated'
              ? 'bg-neutral-900 text-white'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          Clássicos Brasileiros
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('poetrydb');
            setQuery('');
            setActivePoem(null);
          }}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
            activeTab === 'poetrydb'
              ? 'bg-neutral-900 text-white'
              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
          }`}
        >
          Internacionais (PoetryDB)
        </button>
      </div>

      {/* Autores famosos (PoetryDB) */}
      {activeTab === 'poetrydb' && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-neutral-500">Autores conhecidos:</p>
          <div className="flex flex-wrap gap-1.5">
            {FAMOUS_POETRYDB_AUTHORS.map((author) => (
              <button
                key={author}
                type="button"
                onClick={() => handleSelectFamousAuthor(author)}
                className={`rounded-full border px-2.5 py-1 text-xs transition ${
                  query.toLowerCase() === author.toLowerCase()
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                {author}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Formulário de busca */}
      <form onSubmit={handleSearchSubmit} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            activeTab === 'poetrydb'
              ? 'Pesquisar autor em inglês (ex: Shakespeare)...'
              : 'Filtrar por autor ou título brasileiro...'
          }
          className="flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        />
        <button
          type="submit"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
        >
          Buscar
        </button>
      </form>

      {error && (
        <p className="rounded-lg bg-red-50 p-2.5 text-xs text-red-600">{error}</p>
      )}

      {/* Lista e Leitor */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
          {loading ? (
            <p className="text-sm text-neutral-500">Carregando poemas...</p>
          ) : poems.length === 0 ? (
            <p className="text-sm text-neutral-500">
              {activeTab === 'poetrydb'
                ? 'Selecione um autor acima ou pesquise pelo nome.'
                : 'Nenhum poema encontrado.'}
            </p>
          ) : (
            poems.map((poem) => (
              <button
                key={poem.id}
                type="button"
                onClick={() => handleOpenPoem(poem)}
                className={`w-full rounded-lg border p-3 text-left transition ${
                  activePoem?.id === poem.id
                    ? 'border-neutral-900 bg-neutral-50'
                    : 'border-neutral-200 hover:border-neutral-400'
                }`}
              >
                <div className="text-sm font-semibold text-neutral-900">{poem.title}</div>
                <div className="text-xs text-neutral-500">{poem.author}</div>
              </button>
            ))
          )}
        </div>

        {/* Visualização e Controles de Idioma */}
        <div className="flex flex-col justify-between rounded-lg border border-neutral-200 bg-neutral-50 p-4">
          {activePoem ? (
            <>
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-base font-semibold text-neutral-900">{shownTitle}</h4>
                    <p className="text-xs text-neutral-600">{activePoem.author}</p>
                  </div>

                  {activePoem.source === 'poetrydb' && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDisplayLang('en')}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                          displayLang === 'en'
                            ? 'bg-neutral-900 text-white'
                            : 'border border-neutral-300 bg-white text-neutral-700'
                        }`}
                      >
                        Inglês (EN)
                      </button>
                      <button
                        type="button"
                        disabled={translatingId === activePoem.id}
                        onClick={handleTranslateToPt}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                          displayLang === 'pt'
                            ? 'bg-neutral-900 text-white'
                            : 'border border-neutral-300 bg-white text-neutral-700'
                        }`}
                      >
                        {translatingId === activePoem.id
                          ? 'Traduzindo...'
                          : 'Traduzir (PT)'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="max-h-56 overflow-y-auto whitespace-pre-line font-serif text-sm leading-relaxed text-neutral-800">
                  {shownLines?.map((line, i) => (
                    <p key={i} className={line === '' ? 'h-3' : ''}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleConfirmAttach}
                className="mt-4 w-full rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white hover:bg-neutral-800"
              >
                {selectedPoemId === activePoem.id
                  ? 'Poema anexado ao presente ✓'
                  : `Anexar poema (${displayLang.toUpperCase()}) ao presente`}
              </button>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-center text-sm text-neutral-500">
              Selecione um poema na lista ao lado para visualizar e anexar ao presente.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}