import React from 'react';
import { useNavigate } from 'react-router-dom';
import { articles, printArticles, worksheetTemplates, estarTemplates } from '../data/content';
import { features } from './FeatureGrid';

interface SearchItem {
    title: string;
    description: string;
    url: string;
    category: string;
    date?: string;
    tags: string[];
    external?: boolean;
}

const POPULAR_SEARCHES = [
    'eSTAR',
    'SBOM',
    'threat model',
    'ISO 14971',
    'code signing',
    'homomorphic encryption',
];

const MAX_RESULTS = 8;

const AI_ENDPOINT = 'https://site-agent.ravi-dhungel.workers.dev/ask';
const AI_PRIMERS = [
    'What eSTAR cybersecurity deliverables does FDA expect?',
    'How do I generate an SBOM?',
    'Threat model template for 510(k)',
    'ISO 14971 and AI safety',
    'Homomorphic encryption for medical data',
];
interface AiResult { title: string; description: string; url: string; }

function buildIndex(): SearchItem[] {
    const items: SearchItem[] = [];

    for (const article of articles) {
        items.push({
            title: article.title,
            description: article.excerpt,
            url: article.externalUrl ?? `/articles/${article.id}`,
            category: 'Article',
            date: article.date,
            tags: article.tags ?? [],
            external: Boolean(article.externalUrl),
        });
    }

    for (const img of printArticles) {
        const id = img.src.split('/').pop()?.replace('.jpg', '') ?? '';
        items.push({
            title: img.alt,
            description: 'Print article from the MedicSec collection.',
            url: `/articles/print/${id}`,
            category: 'Print Article',
            tags: ['print article'],
        });
    }

    for (const template of worksheetTemplates) {
        items.push({
            title: template.title,
            description: template.description,
            url: template.link,
            category: 'Template',
            tags: template.tags,
        });
    }

    for (const template of estarTemplates) {
        items.push({
            title: template.title,
            description: 'Fill-in eSTAR cybersecurity template for FDA 510(k) submissions.',
            url: template.link,
            category: 'eSTAR Template',
            tags: template.tags,
        });
    }

    for (const feature of features) {
        items.push({
            title: feature.title,
            description: feature.description,
            url: feature.link,
            category: 'Section',
            tags: [],
            external: feature.external,
        });
    }

    // Top-level pages from the navbar / routes (App.tsx, Layout.tsx).
    items.push(
        { title: 'Articles & Insights', description: 'Latest thoughts on medical device security, standards, and industry trends.', url: '/articles', category: 'Page', tags: ['articles', 'insights'] },
        { title: 'Security Templates', description: 'Ready-to-use templates for medical device security documentation, including eSTAR cybersecurity templates.', url: '/templates', category: 'Page', tags: ['templates', 'eSTAR'] },
        { title: 'About Ravi Dhungel', description: 'Medical device cybersecurity and safety engineer.', url: '/about', category: 'Page', tags: ['about', 'Ravi Dhungel'] },
    );

    // Dedupe by URL, keeping the first (most specific) entry.
    const seen = new Set<string>();
    return items.filter((item) => {
        if (seen.has(item.url)) return false;
        seen.add(item.url);
        return true;
    });
}

const SEARCH_INDEX = buildIndex();

function normalize(value: string): string {
    return value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function isSubsequence(needle: string, haystack: string): boolean {
    let i = 0;
    for (const ch of haystack) {
        if (ch === needle[i]) i += 1;
        if (i === needle.length) return true;
    }
    return needle.length === 0;
}

function withinOneEdit(a: string, b: string): boolean {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    let j = 0;
    let edits = 0;
    while (i < a.length && j < b.length) {
        if (a[i] === b[j]) {
            i += 1;
            j += 1;
        } else {
            edits += 1;
            if (edits > 1) return false;
            if (a.length > b.length) i += 1;
            else if (b.length > a.length) j += 1;
            else {
                i += 1;
                j += 1;
            }
        }
    }
    return edits + (a.length - i) + (b.length - j) <= 1;
}

function tokenScore(token: string, item: SearchItem): number {
    const title = normalize(item.title);
    const tags = item.tags.map(normalize);
    const meta = normalize(`${item.category} ${item.date ?? ''}`);
    const description = normalize(item.description);
    const titleWords = title.split(' ');
    const tagWords = tags.flatMap((tag) => tag.split(' '));

    if (title === token) return 120;
    if (titleWords.includes(token)) return 90;
    if (title.startsWith(token)) return 80;
    if (titleWords.some((word) => word.startsWith(token))) return 70;
    if (title.includes(token)) return 60;
    if (tags.some((tag) => tag === token)) return 55;
    if (tagWords.some((word) => word.startsWith(token))) return 45;
    if (meta.split(' ').includes(token)) return 35;
    if (description.includes(token)) return 25;
    if (
        token.length >= 4 &&
        [...titleWords, ...tagWords].some((word) => withinOneEdit(token, word))
    ) {
        return 30;
    }
    if (token.length >= 3 && isSubsequence(token, title.replace(/ /g, ''))) {
        return 15;
    }
    return 0;
}

function search(query: string): SearchItem[] {
    const normalizedQuery = normalize(query);
    if (!normalizedQuery) return [];
    const tokens = normalizedQuery.split(' ');

    return SEARCH_INDEX.map((item) => {
        const scores = tokens.map((token) => tokenScore(token, item));
        if (scores.some((score) => score === 0)) return null;
        let score = scores.reduce((sum, value) => sum + value, 0);
        if (normalize(item.title).includes(normalizedQuery)) score += 50;
        if (normalize(item.description).includes(normalizedQuery)) score += 10;
        if (item.tags.some((tag) => normalize(tag) === normalizedQuery)) score += 40;
        return { item, score };
    })
        .filter((entry): entry is { item: SearchItem; score: number } => entry !== null)
        .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
        .slice(0, MAX_RESULTS)
        .map((entry) => entry.item);
}

export const SiteSearch: React.FC<{ className?: string }> = ({ className = '' }) => {
    const [query, setQuery] = React.useState('');
    const [isOpen, setIsOpen] = React.useState(false);
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [aiAnswer, setAiAnswer] = React.useState('');
    const [aiResults, setAiResults] = React.useState<AiResult[]>([]);
    const [aiLoading, setAiLoading] = React.useState(false);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const listboxId = React.useId();
    const navigate = useNavigate();

    const results = React.useMemo(() => search(query), [query]);
    const hasQuery = query.trim().length > 0;

    React.useEffect(() => {
        function onPointerDown(event: MouseEvent) {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', onPointerDown);
        return () => document.removeEventListener('mousedown', onPointerDown);
    }, []);

    function openResult(item: SearchItem) {
        setIsOpen(false);
        setQuery('');
        if (item.external) {
            window.location.assign(item.url);
        } else {
            navigate(item.url);
        }
    }

    async function askAi(primer?: string) {
        const question = (primer ?? query).trim();
        if (!question || aiLoading) return;
        if (primer) setQuery(primer);
        setIsOpen(true);
        setAiLoading(true);
        setAiAnswer('');
        setAiResults([]);
        try {
            const res = await fetch(AI_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question, site: 'medicsec' }),
            });
            const data = await res.json();
            setAiAnswer(data.answer || data.error || 'No answer right now.');
            setAiResults(data.results || []);
        } catch {
            setAiAnswer('The AI search agent is unavailable right now.');
        } finally {
            setAiLoading(false);
        }
    }

    function runPopularSearch(term: string) {
        setQuery(term);
        setActiveIndex(0);
        setIsOpen(true);
        inputRef.current?.focus();
    }

    const popularChips = (
        <div className="flex flex-wrap gap-2 mt-2">
            {POPULAR_SEARCHES.map((term) => (
                <button
                    key={term}
                    type="button"
                    onClick={() => runPopularSearch(term)}
                    className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 transition-colors"
                >
                    {term}
                </button>
            ))}
        </div>
    );

    return (
        <div ref={rootRef} className={`relative self-center ${className}`}>
            <button
                type="button"
                onClick={() => { setIsOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}
                aria-label="Ask Everest, Ravi's Muse AI agent"
                title="Ask Everest — Ravi's Muse AI agent"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold text-sm pl-1 pr-3 py-1 shadow hover:opacity-90 transition-opacity whitespace-nowrap"
            >
                <img src="/everest-avatar.jpg" alt="" className="w-9 h-9 rounded-full object-cover border-2 border-white" />
                <span>Ask Everest</span>
            </button>

            {isOpen && (
                <div className="fixed left-2 right-2 top-20 lg:absolute lg:left-auto lg:right-0 lg:top-full mt-2 z-50 lg:w-[440px] max-h-[75vh] overflow-y-auto rounded-2xl bg-white shadow-xl ring-1 ring-slate-200 text-left text-slate-900">
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-violet-50 rounded-t-2xl">
                        <div className="flex items-center gap-3 mb-3">
                            <img src="/everest-avatar.jpg" alt="Everest, Ravi's Muse AI agent" className="w-11 h-11 rounded-full object-cover border-2 border-violet-500" />
                            <div>
                                <div className="font-bold text-slate-900">Ask Everest</div>
                                <div className="text-xs text-slate-600">Ravi's Muse AI agent · answers from MedicSec content</div>
                            </div>
                        </div>
                        <input
                            ref={inputRef}
                            type="search"
                            value={query}
                            placeholder="Ask Everest…"
                            aria-label="Ask Everest about MedicSec"
                            autoComplete="off"
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setAiAnswer('');
                                setAiResults([]);
                                setActiveIndex(0);
                            }}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') { event.preventDefault(); askAi(); }
                                if (event.key === 'Escape') setIsOpen(false);
                            }}
                            className="w-full rounded-full bg-white py-2 px-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm outline-none ring-1 ring-slate-300 focus:ring-2 focus:ring-violet-400 [&::-webkit-search-cancel-button]:hidden"
                        />
                        <div className="flex flex-wrap gap-2 mt-3">
                            {AI_PRIMERS.map((primer) => (
                                <button
                                    key={primer}
                                    type="button"
                                    disabled={aiLoading}
                                    onClick={() => askAi(primer)}
                                    className="px-3 py-1 rounded-full bg-white text-slate-800 border border-slate-300 text-sm font-medium hover:bg-violet-50 hover:border-violet-400 transition-colors text-left"
                                >
                                    {primer}
                                </button>
                            ))}
                        </div>
                        <button
                            type="button"
                            disabled={aiLoading || !hasQuery}
                            onClick={() => askAi()}
                            className="w-full mt-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold py-2.5 disabled:opacity-50"
                        >
                            {aiLoading ? 'Asking Everest…' : hasQuery ? `Ask AI: “${query.trim()}”` : 'Type a question, then Ask AI'}
                        </button>
                        {aiAnswer && (
                            <p className="mt-3 text-[15px] leading-relaxed text-slate-900 whitespace-pre-wrap">{aiAnswer}</p>
                        )}
                        {aiResults.length > 0 && (
                            <ul className="mt-2">
                                {aiResults.map((item) => (
                                    <li key={item.url}>
                                        <a href={item.url} onClick={() => setIsOpen(false)} className="block py-2 border-t border-slate-200">
                                            <span className="block font-semibold text-blue-700 underline underline-offset-2">{item.title} ↗</span>
                                            <span className="block text-sm text-slate-600 mt-0.5 line-clamp-2">{item.description}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {hasQuery && results.length > 0 && (
                        <ul role="listbox" id={listboxId} className="py-2">
                            {results.map((item, index) => (
                                <li key={item.url} role="presentation">
                                    <button
                                        type="button"
                                        id={`${listboxId}-option-${index}`}
                                        role="option"
                                        aria-selected={index === activeIndex}
                                        onMouseEnter={() => setActiveIndex(index)}
                                        onClick={() => openResult(item)}
                                        className={`block w-full px-4 py-3 text-left transition-colors ${index === activeIndex ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                                    >
                                        <span className="block font-semibold text-slate-900">{item.title}</span>
                                        <span className="block text-xs font-medium uppercase tracking-wide text-blue-600 mt-0.5">
                                            {item.category}
                                            {item.date ? ` · ${item.date}` : ''}
                                        </span>
                                        <span className="block text-sm text-slate-600 mt-1 line-clamp-2">
                                            {item.description}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {!hasQuery && (
                        <div className="px-4 py-4">
                            <p className="text-sm font-medium text-slate-700">Popular searches</p>
                            {popularChips}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
