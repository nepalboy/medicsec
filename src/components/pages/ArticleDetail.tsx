import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User } from 'lucide-react';

interface ArticleContent {
    title: string;
    date: string;
    author: string;
    image?: string;
    content: React.ReactNode;
}

const articleData: Record<string, ArticleContent> = {
    'how-i-designed-my-first-multi-agent-system': {
        title: 'How I Designed My First Multi-Agent System',
        date: '01 Jan 2027',
        author: 'Ravi Dhungel',
        content: (
            <>
                <p className="text-sm text-slate-500 mb-6"><strong>By Ravi Dhungel — December 31, 2026</strong></p>
                <p className="lead text-xl text-slate-600 mb-8">In 2015, I published an article on IBM's Big Data Hub: <a href="http://web.archive.org/web/20151025143006/http://www.ibmbigdatahub.com:80/blog/designing-secure-and-scalable-internet-things-ecosystem-using-multiagent-systems" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">"Designing a secure and scalable Internet of Things ecosystem using multiagent systems"</a>. My argument then was that as IoT security scale and complexity grow, multi-agent systems — including defensive "blue" agents and offensive "red" agents — could help security teams address that scale. I proposed the conceptual framework. I did not build it. The models and tooling to build it cheaply did not exist for an individual engineer.</p>
                <p>Looking back, that 2015 analysis got the direction right. The core insight still holds: one monolithic defender cannot match a distributed, always-changing attack surface, so you divide the problem among specialized agents — blue agents that monitor and defend, red agents that probe your own systems first — each with a bounded role and clear trust boundaries. What it could not foresee was how agents would be created. In 2015, an "agent" meant hand-written rules and state machines; building one was a research project. A decade later, a language model supplies the reasoning, tool use supplies the hands, cheap inference supplies the scale, and a small orchestrator supplies coordination. Creating multi-agents is no longer programming every decision — it is designing roles, tools, permissions, and grounding so the model decides well inside boundaries you control.</p>
                <blockquote className="border-l-4 border-blue-600 bg-slate-50 rounded-r-xl px-6 py-4 my-6">
                    <p className="text-lg italic text-slate-700 leading-relaxed">"Thus I propose the use of highly scalable multiagent systems to secure the IoT ecosystem. Accordingly, in this blog, I have identified major design components of such systems while discussing challenges to implementing an infrastructure of this type on a large scale. Indeed, I expect just such security applications as I have described to begin emerging as a means of addressing the security challenges faced by IoT infrastructure."</p>
                    <footer className="text-sm text-slate-500 mt-3 not-italic">— Ravi Dhungel, <a href="http://web.archive.org/web/20151025143006/http://www.ibmbigdatahub.com:80/blog/designing-secure-and-scalable-internet-things-ecosystem-using-multiagent-systems" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">IBM Big Data Hub</a>, September 18, 2015</footer>
                </blockquote>
                <p>A decade later, the tooling exists. On the last day of 2026 I built Ask Everest, a live search-and-answer agent serving nepaliboy.com and medicsec.com, and — briefly at the end — a two-agent stock system on an old ThinkPad.</p>
                <p>One rule before we start:</p>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed my-4">{`export GEMINI_API_KEY=██████████`}</pre>
                <p>That black bar is deliberate. A key is a password. It lives in an environment variable or a secrets store, never in code, never in an article, never in a screenshot.</p>
                <h3 className="text-2xl font-bold mt-8 mb-4">What I built: Ask Everest</h3>
                <p>A visitor to nepaliboy.com or medicsec.com clicks the purple Ask Everest badge, asks a question in plain English, and gets an AI answer on top with ranked links to the exact pages below it. No search bar. The agent brain is a Cloudflare Worker calling Google's Gemini model (<code className="bg-slate-100 px-1 rounded text-sm">gemini-3.5-flash-lite</code>, free tier); the facts come from a JSON index of my own site content, rebuilt daily by GitHub Actions. Total running cost: $0.</p>
                <h3 className="text-2xl font-bold mt-8 mb-4">Architecture</h3>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed my-4">{`Visitor on nepaliboy.com / medicsec.com
        │  clicks Ask Everest badge, types a question
        ▼
React panel (SiteSearch component, in each site's repo)
        │  POST /ask  {"question": "...", "site": "nepaliboy" | "medicsec"}
        ▼
Cloudflare Worker  site-agent.ravi-dhungel.workers.dev
        │  1. keyword-scores the question against a JSON index
        │     (index.json / index-medicsec.json, cached 10 minutes)
        │  2. sends top 6 matches + question to Gemini
        │  3. Gemini answers ONLY from that content, citing [1] [2]
        ▼
{ answer, results: [{title, description, url}] }
        │
        ▼
Panel shows: AI answer on top, ranked blue underlined links below,
primer questions, deterministic search results underneath`}</pre>
                <p>The key decision: <strong>retrieval first, generation second.</strong> Deterministic keyword search finds matched pages; the model may answer only from them, with citations, admitting gaps. That keeps a small, cheap model honest — visitors ask "which mountains has Ravi climbed?" in their own words and get a direct answer plus source links.</p>
                <h3 className="text-2xl font-bold mt-8 mb-4">The index: the agent's memory</h3>
                <p>Index scripts live in the same public repo, <code className="bg-slate-100 px-1 rounded text-sm">github.com/nepalboy/site-agent</code> — public so any engineer can read the code. <code className="bg-slate-100 px-1 rounded text-sm">build-index.mjs</code> reads <code className="bg-slate-100 px-1 rounded text-sm">src/data/projects.ts</code> from nepaliboy (59 items); <code className="bg-slate-100 px-1 rounded text-sm">build-index-medicsec.mjs</code> reads <code className="bg-slate-100 px-1 rounded text-sm">src/data/content.ts</code> from medicsec (23 items). Each item carries title, description, tags, URL. GitHub Actions (daily cron <code className="bg-slate-100 px-1 rounded text-sm">17 9 * * *</code> UTC) rebuilds both and commits if changed, so a new article reaches the agent within a day, zero manual steps. The Worker caches each index 10 minutes.</p>
                <p>Lesson: <strong>index URLs must match your router exactly.</strong> Medicsec uses HashRouter (<code className="bg-slate-100 px-1 rounded text-sm">/#/articles/...</code>); my first index didn't, and every medicsec agent link 404'd. Test agent links, not just page links.</p>
                <h3 className="text-2xl font-bold mt-8 mb-4">The Worker: essentials</h3>
                <p>You need a free Gemini key from Google AI Studio, a GitHub account, and a free Cloudflare account. Google may use free-tier prompts to improve its products — never send private data through it. Public website content is fine.</p>
                <p>The Worker is plain JavaScript, no framework. Its configuration:</p>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed my-4">{`# wrangler.toml
name = "site-agent"
main = "src/worker.js"
compatibility_date = "2026-12-01"

[vars]
INDEX_URL = "https://raw.githubusercontent.com/nepalboy/site-agent/main/public/index.json"
INDEX_URL_MEDICSEC = "https://raw.githubusercontent.com/nepalboy/site-agent/main/public/index-medicsec.json"

workers_dev = true`}</pre>
                <p>That last line cost me time: without <code className="bg-slate-100 px-1 rounded text-sm">workers_dev = true</code>, Cloudflare deployed the Worker but gave it no URL — "No URLs enabled." If your Worker deploys and you cannot find its address, check this first.</p>
                <p>Set the key as a secret, never in code:</p>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed my-4">{`npx wrangler secret put GEMINI_API_KEY
# paste the key at the prompt: ██████████`}</pre>
                <p>I deployed by importing the GitHub repo in the Cloudflare dashboard and setting the encrypted secret there. Either way the key exists only in Cloudflare's secret store — not in the repo or websites, and a visitor's browser never sees it.</p>
                <p>Inside the Worker, note the security controls, because they are the point: CORS locked to my four domain variants, question capped at 500 characters, answer grounded only in retrieved content, key only from the secret store.</p>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed my-4">{`const MODEL = "gemini-3.5-flash-lite";
const ALLOWED_ORIGINS = [
  "https://www.nepaliboy.com",
  "https://nepaliboy.com",
  "https://www.medicsec.com",
  "https://medicsec.com",
];

const SITES = {
  nepaliboy: { indexVar: "INDEX_URL", persona: "You are Everest, Ravi Dhungel's Muse AI agent, answering on nepaliboy.com, his personal site." },
  medicsec: { indexVar: "INDEX_URL_MEDICSEC", persona: "You are Everest, Ravi Dhungel's Muse AI agent, answering on medicsec.com, his medical-device cybersecurity and safety site. Be precise about FDA, eSTAR, ISO 14971, IEC 62304 terminology." },
};`}</pre>
                <p>One Worker serves both sites; the <code className="bg-slate-100 px-1 rounded text-sm">site</code> field in the request selects the index and persona. Scoring is deliberately simple and explainable — title match 5 points, tag match 3, body match 1, top 6 results:</p>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed my-4">{`function score(item, terms) {
  const title = item.title.toLowerCase();
  const hay = \`\${title} \${item.description} \${item.tags.join(" ")}\`.toLowerCase();
  let s = 0;
  for (const t of terms) {
    if (title.includes(t)) s += 5;
    if (item.tags.some((tag) => tag.toLowerCase().includes(t))) s += 3;
    if (hay.includes(t)) s += 1;
  }
  return s;
}`}</pre>
                <p>And the grounded prompt — the most important lines in the whole system:</p>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed my-4">{`const prompt =
  SITES[site].persona +
  " Answer the visitor's question using ONLY the " +
  "site content below. Be brief (2-4 sentences), friendly, and " +
  "cite sources as [1], [2]. If the content does not answer it, " +
  "say so honestly and suggest the closest link.\\n\\n" +
  \`SITE CONTENT:\\n\${context}\\n\\nQUESTION: \${question}\`;`}</pre>
                <p>The Gemini call is a plain HTTPS POST, key in a header from the secret — <code className="bg-slate-100 px-1 rounded text-sm">env.GEMINI_API_KEY</code> = <code className="bg-slate-100 px-1 rounded text-sm">██████████</code>. The Worker returns <code className="bg-slate-100 px-1 rounded text-sm">&#123; answer, results &#125;</code>; if Gemini is unavailable, deterministic links still return.</p>
                <h3 className="text-2xl font-bold mt-8 mb-4">The panel, and verifying like an engineer</h3>
                <p>Both sites are React + Vite + TypeScript. <code className="bg-slate-100 px-1 rounded text-sm">SiteSearch</code> renders only a purple Ask Everest badge in the navbar — my final decision was "we don't need search bar." Clicking opens a panel: avatar and agent info, input with placeholder "Ask Everest…", primer questions (on medicsec: "What eSTAR cybersecurity deliverables does FDA expect?"), then the AI answer, ranked blue underlined links with ↗, and deterministic results underneath.</p>
                <p>Verify in a real browser: badge → eSTAR primer → blue eSTAR title → <code className="bg-slate-100 px-1 rounded text-sm">https://www.medicsec.com/#/articles/estar-cybersecurity-510k</code>, panel closed, article loaded. That caught the real bugs:</p>
                <ul className="list-disc pl-6 mb-4 space-y-2"><li><strong>Blank homepage after deploy.</strong> <code className="bg-slate-100 px-1 rounded text-sm">index.html</code> referenced a JS bundle not in the deploy. Verify <code className="bg-slate-100 px-1 rounded text-sm">dist</code> asset hashes and the live bundle after pushing; "Published" is not verification.</li><li><strong>"Still not clicking."</strong> Titles styled like headings didn't look clickable; then the open panel covered the destination. Fixes: blue underlined titles with ↗, close panel on click. If a user says it's not clicking, believe them.</li><li><strong>Mobile overflow.</strong> Panel ran off small screens until pinned to the viewport under 768px, 8px margins, scrollable.</li></ul>
                <h3 className="text-2xl font-bold mt-8 mb-4">Security: how I think about agents</h3>
                <p><strong>Agent RBAC is administered by the platform owner — the agent manager — not by developers.</strong> Developers build workflows; if they also administer permissions, every workflow author becomes their own approver — a disaster. Ask Everest applies this at small scale: the model gets exactly one capability, answering from retrieved content with citations. It cannot browse, run code, or read files. Least privilege is the boundary you design on day one.</p>
                <p>The other controls are in the code above: keys in secrets only (<code className="bg-slate-100 px-1 rounded text-sm">GEMINI_API_KEY=██████████</code>), CORS locked to my domains, 500-character cap, grounded citations, honest gaps, no sensitive data through free-tier prompts.</p>
                <p>Keep the lanes separate: safety is about hazards, deterministic and probabilistic; cybersecurity is about malicious intent, which does not model probabilistically. An agent prompt-injected into misusing its tools is a cybersecurity problem that can create a safety hazard. Design so the worst case is boring — here, a wrong answer with a citation a visitor can check.</p>
                <h3 className="text-2xl font-bold mt-8 mb-4">Briefly: the ThinkPad stock agents</h3>
                <p>The same day, on a 2016 Lenovo ThinkPad T460s running Ubuntu (2-core i5, 4 GB RAM — enough, because the model runs in Google's cloud on the Gemini free tier), I built a second, smaller multi-agent system. Agent 1 is a Gemini agent with two tools, <code className="bg-slate-100 px-1 rounded text-sm">fetch_stock</code> and <code className="bg-slate-100 px-1 rounded text-sm">save_prices</code>; the model itself picks the top-10 US companies, calls the Yahoo Finance chart endpoint for each ticker, and writes <code className="bg-slate-100 px-1 rounded text-sm">data/prices.json</code>. Agent 2 reads that file, fetches 30 days of history per symbol itself, predicts the next trading day's close with a confidence percentage and one-line reasoning, and appends to <code className="bg-slate-100 px-1 rounded text-sm">data/predictions.json</code> with a timestamp, so over days you build a track record you can score. An orchestrator runs both every 10 minutes; Ctrl+C stops it. The contract between the agents is a file — no shared memory, no framework, no message bus. For a first system, a file contract you can open and inspect beats an abstraction you cannot.</p>
                <p>The whole idea is one line of configuration:</p>
                <pre className="bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed my-4">{`config=types.GenerateContentConfig(tools=[fetch_stock, save_prices])`}</pre>
                <p>You hand the model Python functions; the SDK turns their signatures and docstrings into tool declarations; the model decides when to call them. Your docstrings are now an API contract for a model, so write them like one. Two lessons from that build: list the models your key can actually see before hard-coding one — my first model name 404'd, which at least proved the key worked — and free data sources die quietly (Stooq began requiring an API key, so version 2 switched to Yahoo Finance; tool errors return as data so the model can retry once and skip, instead of crashing). My Dec 31 run chose AAPL, MSFT, NVDA, GOOGL, AMZN, META, BRK.B, LLY, AVGO, TSLA, with honest coin-flip confidences around 52–55%. <strong>This is an educational exercise, not financial advice.</strong> A language model extrapolating 30 days of closes has no edge, and pretending otherwise would be dishonest engineering.</p>
                <h3 className="text-2xl font-bold mt-8 mb-4">Troubleshooting</h3>
                <div className="overflow-x-auto my-4"><table className="min-w-full border-collapse border border-slate-200 text-left text-sm"><thead><tr><th className="border border-slate-200 px-3 py-2 bg-slate-50">Symptom</th><th className="border border-slate-200 px-3 py-2 bg-slate-50">Cause</th><th className="border border-slate-200 px-3 py-2 bg-slate-50">Fix</th></tr></thead><tbody><tr><td className="border border-slate-200 px-3 py-2">404 on first Gemini call</td><td className="border border-slate-200 px-3 py-2">Model name doesn't exist for your key</td><td className="border border-slate-200 px-3 py-2">List models your key can see; use an exact name, e.g. <code className="bg-slate-100 px-1 rounded text-sm">gemini-3.5-flash-lite</code></td></tr><tr><td className="border border-slate-200 px-3 py-2">Worker deploys, no URL</td><td className="border border-slate-200 px-3 py-2"><code className="bg-slate-100 px-1 rounded text-sm">workers_dev</code> not enabled</td><td className="border border-slate-200 px-3 py-2">Add <code className="bg-slate-100 px-1 rounded text-sm">workers_dev = true</code> to <code className="bg-slate-100 px-1 rounded text-sm">wrangler.toml</code></td></tr><tr><td className="border border-slate-200 px-3 py-2">Agent links 404 on a HashRouter site</td><td className="border border-slate-200 px-3 py-2">Index URLs missing <code className="bg-slate-100 px-1 rounded text-sm">/#/</code></td><td className="border border-slate-200 px-3 py-2">Generate URLs in the router's exact form; test agent links</td></tr><tr><td className="border border-slate-200 px-3 py-2">Clicking a result "does nothing"</td><td className="border border-slate-200 px-3 py-2">Panel stays open covering destination</td><td className="border border-slate-200 px-3 py-2">Close panel on result click; style titles as real links</td></tr><tr><td className="border border-slate-200 px-3 py-2">Blank page after deploy</td><td className="border border-slate-200 px-3 py-2"><code className="bg-slate-100 px-1 rounded text-sm">index.html</code> references a bundle not in the deploy</td><td className="border border-slate-200 px-3 py-2">Verify <code className="bg-slate-100 px-1 rounded text-sm">dist</code> asset hashes; verify live bundle after push</td></tr></tbody></table></div>
                <h3 className="text-2xl font-bold mt-8 mb-4">What I would do next</h3>
                <p>Score the stock predictions against actual closes and publish the accuracy, even if 50%. Add a third agent only when the first two are measured. The grounded pattern — retrieve, cite, admit gaps — is what I would want wherever a confident wrong answer is worse than none.</p>
                <p>In 2015 I could only propose the framework. In 2026 I built both systems in one day, on free tiers, on hardware from 2016, with an AI assistant doing the heavy lifting and me making the decisions. That division of labor is the real lesson. The agent proposes; the engineer disposes. Keep it that way.</p>
            </>
        )
    },
    'ai-safety-challenges': {
        title: 'AI Safety Challenges for Medical Devices: Quality Management, Safety Assurance, and the Technical Limitations of Machine Learning',
        date: '15 Oct 2026',
        author: 'Ravi Dhungel',
        content: (
            <>
                <p className="lead text-xl text-slate-600 mb-8">
                    With over 1,000 FDA-authorized AI/ML-enabled devices, a finalized Predetermined Change Control
                    Plan (PCCP) framework, and a dedicated device classification for machine-learning imaging software
                    (21 CFR 892.2055), artificial intelligence is now a regulated modality in medical devices. Yet the
                    assurance infrastructure of the industry — design controls per the QMSR and ISO 13485, ISO 14971
                    risk management, IEC 62304 software lifecycle processes — was architected for deterministic
                    systems. This article analyzes three loci of strain: quality management, safety assurance, and the
                    intrinsic technical limitations of machine learning.
                </p>

                <p>
                    This article is a companion to <em>"AI To Develop Safe Medical Devices,"</em> published in <em>The
                    Rising Nepal</em> (<a href="https://risingnepaldaily.com/news/53599" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">risingnepaldaily.com/news/53599</a>),
                    which examined the opportunity: generative AI accelerating design prototyping, scaled verification
                    and validation (V&amp;V), automated regulatory compliance, and AI-driven post-market surveillance.
                    Each opportunity entails a corresponding assurance obligation. What follows defines those
                    obligations.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">1. Quality Management Under Strain</h3>
                <p>
                    The QMSR (21 CFR Part 820, effective February 2026) and ISO 13485 §7.3 presuppose a deterministic
                    design cascade: specified inputs → engineered outputs → verification → validation → transfer. ML
                    violates the central presupposition: the design output (trained weights) is not engineered but
                    induced from data via a stochastic optimization process. Device behavior is thus an emergent
                    property of the dataset, loss function, architecture, and training procedure — none of which are
                    captured in a conventional requirements specification.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">1.1 Design controls and the learned-behavior problem</h4>
                <p>
                    For ML-enabled devices, the behavior-determining design inputs are the dataset specification,
                    annotation protocol, architecture selection, training procedure, and performance acceptance
                    criteria. The design history file (DHF) must therefore implement an extended traceability chain
                    beyond the classical requirement → design element → test matrix:
                </p>
                <p className="bg-slate-50 border-l-4 border-blue-500 pl-4 py-3 my-4 italic text-slate-700">
                    Clinical need → data specification → dataset version → annotation protocol →
                    training run (code + hyperparameters + seed) → model version →
                    verification evidence → validation evidence → performance claim
                </p>
                <p>
                    Each link requires documentation, version control, and independent review. Design reviews must
                    integrate data science, clinical, and risk management functions; a review approving a model
                    without examining its training data evaluates nothing.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">1.2 Data as a design input</h4>
                <p>
                    Data determining behavior is data functioning as a design input, subject to design-input controls:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>
                        <strong>Data collection protocol</strong> (controlled document): inclusion/exclusion criteria,
                        acquisition parameters, de-identification procedures, annotator qualification requirements,
                        disagreement adjudication methodology, and achieved inter-annotator agreement metrics.
                    </li>
                    <li>
                        <strong>Acceptance criteria</strong>: sample-size justification derived from the statistical
                        claims asserted (e.g., positive-case counts required to bound sensitivity confidence
                        intervals), demographic and multi-site coverage mapped to the intended population, and
                        pre-defined rejection gates for corrupted or mislabeled records.
                    </li>
                    <li>
                        <strong>Versioning and lineage</strong>: immutable dataset-version → model-version traceability.
                        Data modifications constitute design changes subject to design change control and risk
                        assessment.
                    </li>
                    <li>
                        <strong>Reference-standard characterization</strong>: ground truth in medical AI is typically
                        expert consensus with a non-zero error rate. The reference standard's limitations and the
                        adjudication process are validation inputs requiring disclosure, not appendices.
                    </li>
                </ul>

                <h4 className="text-xl font-bold mt-6 mb-3">1.3 Verification and validation of probabilistic systems</h4>
                <p>
                    <strong>Verification</strong> (correct construction): training-pipeline code review, run
                    reproducibility (fixed seeds, versioned environments, deterministic operators where feasible), and
                    data-pipeline validation. <strong>Validation</strong> (correct model): statistical inference
                    under strict protocol discipline —
                </p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>
                        <strong>Independent test sets</strong>, locked prior to training completion, with zero
                        influence on model selection. Train-test leakage nullifies performance claims entirely — a
                        frequent and critical failure mode.
                    </li>
                    <li>
                        <strong>Pre-specified endpoints</strong>: primary performance metrics, acceptance criteria,
                        non-inferiority margins, and subgroup analyses defined in the validation protocol before
                        execution, never fitted post hoc.
                    </li>
                    <li>
                        <strong>Representativeness</strong>: test distribution must match the intended-use population
                        across scanners, demographics, prevalence, and severity spectra. Validation on
                        academic-center data does not transfer to community-clinic deployment.
                    </li>
                    <li>
                        <strong>Interval estimates</strong>: point estimates of sensitivity/specificity are not
                        validation evidence; confidence intervals are, and their width quantifies epistemic
                        uncertainty about the claim itself.
                    </li>
                </ul>

                <h4 className="text-xl font-bold mt-6 mb-3">1.4 Change control: the PCCP in practice</h4>
                <p>
                    The FDA's December 2024 final guidance, <em>Marketing Submission Recommendations for a
                    Predetermined Change Control Plan for AI/ML-Enabled Device Software Functions</em>, structures
                    authorized post-market modification around three elements:
                </p>
                <ol className="list-decimal pl-6 space-y-4 my-6">
                    <li>
                        <strong>Detailed Description of Modifications</strong> (SaMD pre-specifications): bounded,
                        enumerated anticipated changes (e.g., retraining on additional scanner manufacturers'
                        data; threshold adjustment within 0.65–0.80). Open-ended "performance improvement" is not a
                        pre-specification.
                    </li>
                    <li>
                        <strong>Modification Protocol</strong> (algorithm change protocol): the reproducible,
                        auditable methodology for implementing each change — data governance, retraining procedures,
                        performance evaluation, and verification activities, anchored in QMSR design controls.
                    </li>
                    <li>
                        <strong>Impact Assessment</strong>: structured analysis of safety/effectiveness impact per
                        modification, explicitly addressing performance drift, dataset shift, and subpopulation
                        effects.
                    </li>
                </ol>
                <p>
                    The authorized PCCP becomes part of the marketing authorization; in-scope modifications ship
                    without new submissions, while out-of-scope changes (intended-use modifications, novel clinical
                    claims, new risk introduction) require a new 510(k) or PMA supplement. Predominant 2026
                    deficiencies: protocols specifying <em>what</em> without <em>how</em>, absent modification
                    boundaries, and no validation plan benchmarking updated versions against the cleared performance
                    baseline. Unauthorized out-of-plan implementation constitutes adulteration exposure.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">1.5 IEC 62304 and the software-item problem</h4>
                <p>
                    IEC 62304's verification edifice presupposes behavior fully determined by reviewable, testable
                    code. ML behavior is determined by code <em>plus</em> data <em>plus</em> training stochasticity;
                    weights are artifacts no code review can evaluate. Pre-trained and foundation models present the
                    sharper case: under 62304 they constitute SOUP (Software of Unknown Provenance), yet clause
                    8.1.2's requirements for documented requirements, architecture, and verification are seldom
                    satisfiable for such models. The defensible treatment is high-risk SOUP classification with
                    compensatory validation — extensive independent testing on manufacturer-curated data, documented
                    limitations, and architectural isolation containing failure-mode propagation.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">1.6 Supplier controls for the ML supply chain</h4>
                <p>
                    Annotation vendors, data brokers, and cloud training platforms are suppliers under QMSR §820.50 /
                    ISO 13485 §7.4, requiring qualification, contractual data-quality and handling requirements, and
                    ongoing monitoring. Annotator-workforce instability at a labeling vendor is a direct threat to
                    design-input integrity.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">2. Safety Assurance: ISO 14971 Meets Machine Learning</h3>
                <p>
                    The ISO 14971 risk management process — hazard identification, risk estimation and evaluation,
                    control implementation, effectiveness verification, production monitoring — requires expansion,
                    not replacement, for ML-enabled devices.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">2.1 A third category of failure</h4>
                <p>
                    Extending the argument of my cybersecurity–safety linkage analysis — that safety risk
                    (stochastic, frequentist) and cybersecurity risk (adversarial, intentional, non-probabilistic)
                    demand distinct yet coordinated processes — ML introduces a <strong>third failure
                    category</strong>, reducible to neither:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>
                        Not <strong>random failure</strong>: the model does not degrade stochastically. Identical
                        inputs deterministically reproduce identical erroneous outputs; classical failure-rate
                        estimation from field returns is inapplicable.
                    </li>
                    <li>
                        Not <strong>attack</strong>: misclassification of an underrepresented presentation involves no
                        adversary. The model executes its design faithfully; the learned mapping itself is deficient
                        for the case at hand.
                    </li>
                </ul>
                <p>
                    ML failure is <strong>statistical and systematic</strong> — nominal aggregate generalization
                    coexisting with concentrated failures on identifiable subpopulations and edge cases. This
                    necessitates a dedicated risk vocabulary: performance bounds, subgroup guarantees, operating
                    envelopes, and monitoring thresholds, rather than hardware-reliability probabilities or
                    exploitability judgments forced onto model behavior.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">2.2 Expanded hazard taxonomy</h4>
                <div className="overflow-x-auto my-8">
                    <table className="min-w-full border-collapse border border-slate-200 text-left text-sm">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-4 py-2 border border-slate-200 font-bold">Hazard</th>
                                <th className="px-4 py-2 border border-slate-200 font-bold">Mechanism</th>
                                <th className="px-4 py-2 border border-slate-200 font-bold">Harm</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Misclassification (false negatives / positives)</td>
                                <td className="px-4 py-2 border border-slate-200">Statistical error on out-of-sample inputs</td>
                                <td className="px-4 py-2 border border-slate-200">Missed diagnosis; unwarranted invasive intervention</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Automation bias</td>
                                <td className="px-4 py-2 border border-slate-200">Operator deference suppressing independent verification</td>
                                <td className="px-4 py-2 border border-slate-200">Model errors propagate into clinical decisions unchecked</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Distributional shift</td>
                                <td className="px-4 py-2 border border-slate-200">Deployment distribution diverges from training distribution</td>
                                <td className="px-4 py-2 border border-slate-200">Silent in-field performance degradation</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Opacity</td>
                                <td className="px-4 py-2 border border-slate-200">Absence of causal decision account</td>
                                <td className="px-4 py-2 border border-slate-200">Hazardous states unforeseeable and uninvestigable</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Reference-standard error</td>
                                <td className="px-4 py-2 border border-slate-200">Imperfect ground truth; annotator discordance</td>
                                <td className="px-4 py-2 border border-slate-200">Model optimizes toward an incorrect target</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Feedback loops</td>
                                <td className="px-4 py-2 border border-slate-200">Model outputs contaminate subsequent training data</td>
                                <td className="px-4 py-2 border border-slate-200">Bias amplification; progressive degradation</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Miscalibration</td>
                                <td className="px-4 py-2 border border-slate-200">Overconfident erroneous outputs</td>
                                <td className="px-4 py-2 border border-slate-200">No reliable abstention signal; errors present as certainties</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Adversarial input</td>
                                <td className="px-4 py-2 border border-slate-200">Perturbation-crafted misclassification</td>
                                <td className="px-4 py-2 border border-slate-200">Targeted errors at the safety–security boundary</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h4 className="text-xl font-bold mt-6 mb-3">2.3 Risk controls for ML hazards</h4>
                <p>
                    The ISO 14971 control hierarchy applies directly once hazards are correctly identified:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                    <li>
                        <strong>Inherent safety by design</strong>: enforced operating envelopes — input-validity
                        screening rejecting out-of-distribution data rather than inferring over it; confidence gating
                        suppressing sub-threshold outputs; graceful degradation to defined safe states (e.g.,
                        "indeterminate — refer to clinician") in place of confident error.
                    </li>
                    <li>
                        <strong>Protective measures</strong>: deliberately architected human oversight.
                        Human-in-the-loop (advisory AI, human decides) preserves accountability only where workflows
                        genuinely permit dissent; human-on-the-loop (supervised autonomy with override) requires
                        anomaly-salient interfaces. Nominal "clinician review" checkboxes are not controls.
                    </li>
                    <li>
                        <strong>Information for safety</strong>: labeling specifying the indicated population, known
                        limitations, subgroup-stratified performance, and advisory status of outputs — with residual
                        statistical risk disclosed quantitatively, not minimized in marketing language.
                    </li>
                </ul>

                <h4 className="text-xl font-bold mt-6 mb-3">2.4 Usability: IEC 62366-1 and the joint cognitive system</h4>
                <p>
                    A dominant fraction of AI-device risk is use-related rather than algorithmic. Automation bias is a
                    use error: clinician, device, and interface constitute a joint cognitive system, and summative
                    usability validation must evaluate that system — neither the operator nor the model in isolation.
                    Validation must interrogate trust calibration: does the interface convey uncertainty or only
                    conclusions? Can outputs be interrogated and overridden without workflow friction? Does extended
                    use induce complacency under representative time pressure? An interface eliciting over-trust makes
                    the use error itself the hazard, unmitigated by any model-accuracy figure.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">2.5 The ground-truth problem</h4>
                <p>
                    Clinical evaluation rests on reference standards with intrinsic uncertainty — inter-reader
                    discordance, unavailable pathology, consensus-panel biases. Validation against noisy labels
                    measures accuracy-against-noise. Protocols should report reference-standard inter-reader
                    agreement, employ adjudicated panels where feasible, and characterize reference-unreliable cases.
                    A model "exceeding expert performance" on benchmarks derived from those experts' labels
                    demonstrates consistency, not superiority — a distinction the clinical evaluation report must
                    preserve.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">3. Technical Limitations Bounding Assurance</h3>
                <p>
                    Beyond process discipline, ML exhibits intrinsic limitations constraining achievable assurance. A
                    credible safety case enumerates them.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.1 Generalization and distributional shift</h4>
                <p>
                    Validity holds only insofar as the deployment distribution matches the training distribution —
                    an equality never exact in practice. Covariate shift (scanner manufacturers, acquisition
                    protocols), concept drift (evolving practice patterns, prevalence changes), and site-specific
                    workflow effects all displace the target. External validation on held-out sites, without
                    tuning access, is the minimum credible generalization evidence.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.2 Subgroup performance and bias</h4>
                <p>
                    Underrepresented subpopulations — stratified by race, sex, age, geography, disease severity —
                    systematically receive inferior model performance. FDA's 2023 draft guidance explicitly requires
                    accounting for these strata in training and validation data. For diagnostic devices, performance
                    disparity is a safety issue concentrated on identifiable patient cohorts, not a fairness
                    footnote. Subgroup metrics must be pre-specified, measured, disclosed, and, where deficient,
                    must constrain the indicated population.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.3 Adversarial robustness</h4>
                <p>
                    Imperceptible input perturbations can invert model outputs at high reported confidence — a gap
                    no clean test-set accuracy metric closes. Adversarial evaluation and corrupted-input stress
                    testing belong in verification, with results filed in the risk management file. This fragility is
                    precisely the safety–security interface: identical mechanism, accidental or deliberate
                    exploitation.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.4 Opacity and explanation limits</h4>
                <p>
                    Post-hoc attributions (saliency maps, feature attributions, surrogates) approximate rather than
                    reveal model behavior, and can mislead — highlighting plausible regions while decisions key on
                    artifacts. Explanations may aid debugging and operator trust but constitute no verification
                    evidence; safety cases premised on "correct reasoning" inferred from attributions rest on sand.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.5 Calibration</h4>
                <p>
                    A model reporting 90% confidence should be correct at approximately 90% frequency; deep models
                    are characteristically miscalibrated toward overconfidence. Calibration is measurable
                    (reliability diagrams, expected calibration error) and improvable (temperature scaling, Bayesian
                    approximations, ensembling), and should be an acceptance criterion — confidence gating as a risk
                    control is vacuous if confidence values are uncalibrated.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.6 Generative AI: confabulation as hazard</h4>
                <p>
                    Large language and vision-language models generate fluent, confident, clinically false outputs —
                    fabricated findings, invented citations, plausible-but-wrong summaries. In device contexts,
                    confabulation is a hazard requiring explicit controls. Compounding factors: prompt sensitivity
                    (minor input variations yielding unpredictable output shifts) and the unsolved evaluation problem
                    for open-ended generation. Prudent containment is architectural: restrict generative components
                    to bounded tasks (classification, extraction, source-grounded summarization) and validate the
                    constrained behavior, never the model's general capabilities.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.7 On-device constraints</h4>
                <p>
                    Embedded deployment necessitates quantization, pruning, or distillation — each a model
                    modification requiring re-validation of the deployed artifact. Lab-model performance does not
                    transfer by assumption. Hardware-specific validation (target SoC, memory constraints, thermal
                    envelope) is mandatory, and framework/runtime updates are software changes under change control.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.8 Post-market drift and continuous monitoring</h4>
                <p>
                    Practice evolution, sensor aging, and population shifts degrade models over time. FDA's Total
                    Product Lifecycle (TPLC) framework positions market authorization as a midpoint: real-world
                    performance monitoring functions as continuous validation. This demands pre-specified metrics,
                    investigation thresholds, and defined responses — PCCP-governed retraining, version rollback,
                    labeling updates, or field action. Monitoring data pipelines are device components requiring
                    validation; post-market surveillance for AI devices is the validation protocol still running.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">3.9 Cybersecurity interplay</h4>
                <p>
                    AI devices inherit the full cybersecurity burden plus ML-specific attack surfaces: training-time
                    data poisoning, model extraction and inversion (catastrophic for PHI-trained models), and prompt
                    injection against LLM-based functions. FDA's September 2023 cybersecurity guidance applies in
                    full — ML-pipeline threat modeling, SBOM coverage of frameworks and model artifacts, and ML
                    supply-chain vulnerability management. Security and safety analyses remain coordinated but
                    distinct per the linkage model: an adversarial input is simultaneously a cybersecurity event and
                    a safety hazard, and must be dispositioned in both files without mathematical fusion.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">4. FDA AI Guidance: Key References</h3>
                <p>
                    FDA guidance is nonbinding but predictive of review behavior. Essential reading:
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 my-6">
                    <ul className="space-y-4">
                        <li>
                            <strong>AI/ML-Based SaMD Action Plan (January 2021)</strong> — foundational TPLC vision:
                            Good Machine Learning Practice (GMLP), transparency, bias/robustness evaluation, and
                            real-world performance monitoring.
                        </li>
                        <li>
                            <strong>Marketing Submission Recommendations for a PCCP for AI/ML-Enabled Device Software
                            Functions (final, December 2024)</strong> — the PCCP framework: pre-specified
                            modifications, modification protocol, impact assessment. Prerequisite reading for any
                            submission involving learning or updatable models.
                        </li>
                        <li>
                            <strong>Draft guidance on AI-enabled devices (January 2025)</strong> — first guidance
                            spanning the full lifecycle (design through postmarket monitoring), issued as authorized
                            AI/ML devices exceeded 1,000.
                        </li>
                        <li>
                            <strong>21 CFR 892.2055 (effective June 17, 2026)</strong> — Class II classification with
                            special controls for radiological ML-based quantitative imaging software incorporating a
                            PCCP: design V&amp;V, post-clearance-change risk management, PCCP-specific labeling
                            including version history.
                        </li>
                        <li>
                            <strong>QMSR, 21 CFR Part 820 (effective February 2026)</strong> — modernized quality
                            system regulation (ISO 13485-aligned) housing PCCP modification protocols as design
                            change control.
                        </li>
                    </ul>
                    <p className="mt-4 text-sm">
                        FDA maintains a living AI/ML-device index on fda.gov (search "Artificial Intelligence and
                        Machine Learning in Software as a Medical Device"). For novel AI devices, a pre-submission
                        (Q-Sub) meeting aligning the validation plan and PCCP scope before pivotal work begins is
                        the highest-leverage schedule investment available.
                    </p>
                </div>

                <h3 className="text-2xl font-bold mt-8 mb-4">5. The Companion View: From Opportunity to Assurance</h3>
                <p>
                    Each opportunity identified in the <em>Rising Nepal</em> piece maps to an assurance obligation
                    defined above:
                </p>
                <div className="overflow-x-auto my-8">
                    <table className="min-w-full border-collapse border border-slate-200 text-left text-sm">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-4 py-2 border border-slate-200 font-bold">Opportunity (Rising Nepal)</th>
                                <th className="px-4 py-2 border border-slate-200 font-bold">Assurance obligation (this article)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Rapid AI-generated design prototypes</td>
                                <td className="px-4 py-2 border border-slate-200">Design-control traceability of AI-assisted decisions; outputs valid only insofar as underlying data and assumptions are (§1.1–1.2)</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">V&amp;V at scale</td>
                                <td className="px-4 py-2 border border-slate-200">Statistical validation discipline — locked test sets, pre-specified endpoints, zero leakage — lest scale merely accelerate confident error (§1.3)</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Automated regulatory compliance</td>
                                <td className="px-4 py-2 border border-slate-200">Automation cannot generate underlying evidence: PCCPs, hazard analyses, and usability validation must exist before they can be documented (§1.4, §2)</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Continuous AI post-market surveillance</td>
                                <td className="px-4 py-2 border border-slate-200">Monitoring pipelines are validated device components; metrics, thresholds, and responses pre-specified (§3.8)</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Anatomy-personalized devices</td>
                                <td className="px-4 py-2 border border-slate-200">Patient-specific adaptation is a design change: PCCP-bounded, with subgroup validation spanning the personalization range (§1.4, §3.2)</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p>
                    The combined position: AI can transform safe-device development and monitoring <em>if</em> the
                    quality system, hazard analysis, and validation discipline evolve to govern AI-generated
                    artifacts. Velocity without assurance is accelerated risk.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">6. What Good Looks Like</h3>
                <ol className="list-decimal pl-6 space-y-3 my-6">
                    <li><strong>Data as design artifact</strong> — specified, versioned, traceable, with acceptance criteria and dataset-to-model lineage in the DHF.</li>
                    <li><strong>Extended traceability</strong> — clinical need → data → training → model → evidence → claim, fully documented.</li>
                    <li><strong>Statistical validation discipline</strong> — locked independent test sets, pre-specified endpoints/subgroups, interval estimates, zero leakage.</li>
                    <li><strong>Expanded hazard analysis</strong> — ISO 14971 identification covering model error, automation bias, shift, opacity, miscalibration.</li>
                    <li><strong>Matched controls</strong> — operating envelopes, confidence gating, validated oversight architectures, quantitative residual-risk labeling.</li>
                    <li><strong>Joint-system usability validation</strong> — operator-plus-AI evaluated for trust calibration per IEC 62366-1.</li>
                    <li><strong>Pre-specified change</strong> — PCCP with modification boundaries, protocols, and impact assessment established pre-market.</li>
                    <li><strong>Continuous monitoring</strong> — real-world performance metrics, thresholds, and defined responses; validated monitoring pipelines.</li>
                    <li><strong>Measured calibration</strong> — calibration as acceptance criterion, making abstention a reliable output.</li>
                    <li><strong>Coordinated security analysis</strong> — ML-pipeline threat modeling, SBOM coverage of models/frameworks, safety–security linkage without fusion.</li>
                </ol>

                <h3 className="text-2xl font-bold mt-8 mb-4">7. Conclusion</h3>
                <p>
                    The <em>Rising Nepal</em> vision — generative AI accelerating development of safe, personalized,
                    continuously monitored devices — is realizable only with commensurate assurance discipline. Trust
                    is not an algorithmic property but a quality-system output: data governed as design input, hazard
                    analysis extended to model behavior, change pre-specified, uncertainty calibrated, performance
                    monitored across the device lifetime. AI safety in medical devices is, fundamentally, a quality
                    management problem — more demanding than its deterministic predecessor, bounded by genuine
                    technical limits, and solvable under honest accounting of what the technology can and cannot
                    assure.
                </p>
            </>
        )
    },
    'cyber-safety-dilemma': {
        title: 'Transposing Cybersecurity-to-Safety Risks in Medical Devices: The Dilemma of Mathematical Conversion vs. Judgmental Linkage',
        date: '24 Apr 2026',
        author: 'Ravi Dhungel',
        image: '/images/articles/cyber-safety-viz.png',
        content: (
            <>
                <p className="lead text-xl text-slate-600 mb-8">
                    ISO 14971 safety risk is grounded in classical probability theory, while cybersecurity risk operates under structurally different assumptions. 
                    This article explores why direct mathematical transposition fails and proposes a linkage-based integration model.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">1. Mathematical Incompatibility of the Two Domains</h3>
                <p>
                    ISO 14971 safety risk is defined as: <strong>R = P(harm | hazardous situation) × Severity</strong>. 
                    Here, P is a frequentist or credence-based probability derived from repeatable events under relatively stable conditions.
                </p>
                <p>
                    Cybersecurity risk, however, focuses on <strong>exploitability</strong>, which is not a random variable. 
                    Threat actors are adaptive, goal-directed, and context-sensitive. Assigning numeric likelihoods to exploitability produces "pseudo-mathematics"—the appearance of rigor without formal validity.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">2. Failure Modes of Direct Transposition</h3>
                <div className="overflow-x-auto my-8">
                    <table className="min-w-full border-collapse border border-slate-200 text-left text-sm">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-4 py-2 border border-slate-200 font-bold">Approach</th>
                                <th className="px-4 py-2 border border-slate-200 font-bold">Failure Mode</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Map CVSS base score → safety P category</td>
                                <td className="px-4 py-2 border border-slate-200">CVSS is ordinal and context-dependent; cardinality assumptions are invalid</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Assign exploitability → P(attack) in risk matrix</td>
                                <td className="px-4 py-2 border border-slate-200">Treats a judgment variable as a frequentist probability; no justifiable distribution</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Composite risk score (cyber + safety)</td>
                                <td className="px-4 py-2 border border-slate-200">Mixes non-probabilistic and probabilistic quantities; violates measure theory</td>
                            </tr>
                            <tr>
                                <td className="px-4 py-2 border border-slate-200">Bayesian prior on attacker intent</td>
                                <td className="px-4 py-2 border border-slate-200">Requires stable base rates; adaptive adversaries invalidate stationarity assumption</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h3 className="text-2xl font-bold mt-8 mb-4">3. Limits of Advanced Quantitative Techniques</h3>
                <p>
                    Techniques like Monte Carlo simulation and Bayesian networks are often proposed as bridges, but they fail because they require valid input distributions which, in cybersecurity, are assumed rather than derived.
                </p>
                <ul className="list-disc pl-6 space-y-2">
                    <li><strong>Monte Carlo:</strong> Garbage-in-garbage-out applies directly when input distributions are guessed.</li>
                    <li><strong>Bayesian inference:</strong> Posterior probabilities are only meaningful when the prior is over a stable probability space, not an opinion about attacker capability.</li>
                    <li><strong>Expert judgment:</strong> Calibrated qualitative judgments (high/medium/low) are appropriate; unitless decimal values are not.</li>
                </ul>

                <h3 className="text-2xl font-bold mt-8 mb-4">4. Linkage-Based Integration Model</h3>
                <p>
                    The normative solution, as represented in AAMI TIR57, is parallel, coordinated processes with structured information handoffs, not mathematical fusion. The correct integration follows a conditional structure:
                </p>
                <ol className="list-decimal pl-6 space-y-4 my-6">
                    <li>
                        <strong>Cybersecurity analysis:</strong> Characterize the threat and adverse impact using non-probabilistic reasoning. 
                        <em>Output: "unauthorized modification of infusion rate parameter via unencrypted Bluetooth command channel is credible."</em>
                    </li>
                    <li>
                        <strong>Causal safety linkage:</strong> Expert judgment determines if the cybersecurity condition precipitates a hazardous situation. 
                        <p className="mt-2 text-sm text-slate-600">
                            Linking <strong>Threat IDs</strong> with <strong>Hazard IDs</strong> provides a structured causal bridge between the two methodologies, as identified in AAMI TIR57. This mapping explicitly shows the relationship between security and safety risks, though practitioners should avoid model overfitting since Threat IDs are often specific subsets of broader Hazard IDs.
                        </p>
                        <em>Output: "if the above condition is realized, incorrect dose delivery resulting in over-infusion is a foreseeable hazardous situation."</em>
                    </li>
                </ol>

                <h3 className="text-2xl font-bold mt-8 mb-4">5. Conclusion</h3>
                <p>
                    Cybersecurity and safety risk management answer different questions under different mathematical assumptions. 
                    Attempts to convert exploitability into safety probability introduce formal invalidity. 
                    The linkage-based model preserves both domains' integrity through causal reasoning rather than numerical conversion.
                </p>
            </>
        )
    },
    'evolving-risk': {
        title: 'Evolving Risk Paradigms: Why Medical Device Security Demands a New Approach',
        date: '02 Nov 2025',
        author: 'Ravi Dhungel',
        content: (
            <>
                <p className="lead text-xl text-slate-600 mb-8">
                    The convergence of digital technologies and clinical functionality in modern medical devices has necessitated a paradigm shift in how risk is assessed and managed.
                </p>
                <p>
                    Historically, safety and security risk assessments have operated in parallel but separate domains. 
                    Safety focused on random component failures and foreseeable misuse, while security focused on intentional adversarial actions.
                </p>
                <h3>The Challenge</h3>
                <p>
                    In the modern connected ecosystem, a security vulnerability can directly lead to a safety hazard. 
                    However, the probabilistic models used in ISO 14971 do not directly translate to the intentional, non-random nature of cyber attacks.
                </p>
            </>
        )
    },
    'post-market-surveillance': {
        title: 'Understanding Post-Market Surveillance',
        date: '15 Jan 2025',
        author: 'Ravi Dhungel',
        content: (
            <>
                <p className="lead text-xl text-slate-600 mb-8">
                    Key strategies for maintaining security posture after device deployment. 
                    Continuous monitoring and vulnerability management are critical.
                </p>
                <p>
                    Post-market surveillance is not just a regulatory requirement; it's a vital security function. 
                    As new vulnerabilities are discovered in the wild (0-days, library vulnerabilities like Log4j), manufacturers must have robust processes to assess and mitigate them.
                </p>
            </>
        )
    },
    'cpss-2026': {
        title: 'In Pursuit of the Most Beautiful Conference Venue: Cyber Patient Safety Symposium (CPSS) 2026',
        date: '29 Oct 2026',
        author: 'Ravi Dhungel',
        image: '/images/articles/pacific-seagulls.jpg',
        content: (
            <>
                <p className="lead text-xl text-slate-600 mb-8">
                    October 27–28, 2026 — Seaside Forum and Ted Scripps Room, La Jolla, San Diego.
                    Some conferences you attend for the talks. Some you attend for the people. And once in a
                    while, you walk into a venue so beautiful that the setting itself becomes part of the
                    argument: this work — protecting patients from the machines meant to heal them — deserves
                    a place this good.
                </p>
                <p>
                    CPSS 2026, the Cyber Patient Safety Symposium, ran for two days on the doorstep of the
                    Pacific. The Seaside Forum and the Ted Scripps Room sit within earshot of the ocean in La
                    Jolla, and the beauty of San Diego was not a backdrop to the conference; it was the
                    conference's opening statement. Between sessions, the Pacific did what it always does —
                    it put the scale of the problems discussed inside back into perspective.
                </p>
                <figure className="my-8">
                    <img src="/images/articles/pacific-seagulls.jpg" alt="Two gulls on the roof, watching the surf" className="w-full h-auto rounded-2xl shadow-md" />
                    <figcaption className="text-sm text-slate-500 italic mt-2 text-center">Two gulls on the roof, watching the surf — the venue on the doorstep of the Pacific listening quietly to human safety.</figcaption>
                </figure>
                <figure className="my-8">
                    <img src="/images/articles/pacific-surfers-shore.jpg" alt="Surfers in the water below the venue, La Jolla" className="w-full h-auto rounded-2xl shadow-md" />
                    <figcaption className="text-sm text-slate-500 italic mt-2 text-center">Surfers in the water below the venue, La Jolla.</figcaption>
                </figure>
                <figure className="my-8">
                    <img src="/images/articles/pacific-surfers-board.jpg" alt="Surfers coming in from the Pacific, just steps from the conference" className="w-full h-auto rounded-2xl shadow-md" />
                    <figcaption className="text-sm text-slate-500 italic mt-2 text-center">Surfers coming in from the Pacific, just steps from the conference.</figcaption>
                </figure>

                <h3 className="text-2xl font-bold mt-8 mb-4">The setting, and the food</h3>
                <p>
                    San Diego in late October is hard to beat: warm sun, ocean air, and a campus that feels
                    like it was designed for wandering conversations between sessions. And the food was awesome
                    too — the kind of conference catering that people actually talk about afterward, over
                    coffee, while continuing the debate from the last session.
                </p>
                <figure className="my-8">
                    <img src="/images/articles/coffee-pier.jpg" alt="Coffee with the Scripps Pier behind it" className="w-full h-auto rounded-2xl shadow-md" />
                    <figcaption className="text-sm text-slate-500 italic mt-2 text-center">Coffee with the Scripps Pier behind it — conversations continuing between sessions.</figcaption>
                </figure>

                <h3 className="text-2xl font-bold mt-8 mb-4">The major highlights</h3>

                <h4 className="text-xl font-bold mt-6 mb-3">Medical simulation: the cornerstone of learning medicine</h4>
                <p>
                    The opening program put clinical simulation front and center, and rightly so. Simulation
                    is the cornerstone of learning medicine — the place where clinicians can fail safely,
                    repeat the hard case, and build judgment before a real patient is ever in the room. In a
                    field where the stakes are absolute, the simulator is where competence is earned.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">When AI misreads the medical image during simulation</h4>
                <p>
                    One of the most unsettling threads of the conference was also the simplest to describe:
                    how AI misdiagnosed after AI injects medical image — and in doing so, misled the integrity
                    of the medical data itself. A manipulated input, a confident wrong answer, and suddenly
                    the data downstream across the clinical events can no longer be trusted. It was a live
                    demonstration of why data integrity is not an abstract property in healthcare. When the
                    integrity of a medical device is compromised, the patient pays.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">Where academia meets engineering</h4>
                <p>
                    CPSS is, at its heart, about an intersection: academic problems and engineering problems,
                    brought together to understand the science of patient safety, cybersecurity, computer
                    science and safety engineering in medical devices and healthcare settings. Neither side
                    can solve this alone. The academics bring the models with a plethora of data in volume,
                    veracity and velocity; the engineers bring the constraints of the real world. Science is
                    the quest of answer.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">The graduate students and the sheer volume of data</h4>
                <p>
                    The poster sessions told their own story. A lot of graduate students, postering the sheer
                    volume of data required to capture healthcare entities and objects — the painstaking work
                    of turning the messy reality of a hospital into data structures a system can reason
                    about. It was a reminder of how much foundational work still sits underneath every
                    "AI in healthcare" headline.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">Industry and the security debt</h4>
                <p>
                    Industry, meanwhile, is trying to solve the problems of security debt in medical devices
                    — years of accumulated shortcuts, legacy code, and deferred fixes — while staying
                    compliant with the regulations. The debt is real, it is large, and it cannot be paid down
                    with a single patch cycle. It is a structural problem, and the conference treated it as one.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">A 360-degree view: software quality debt, in multiple dimensions</h4>
                <p>
                    Step back far enough, and the picture becomes a 360-degree view in multiple dimensions:
                    the software quality debt of academia and of the medical device industry, seen together.
                    Universities produce code and prototypes; industry produces products; both carry debt,
                    and the debt compounds over time.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">Moving to the extreme left</h4>
                <p>
                    The hardest challenge the conference kept circling back to was this: how do we fix the
                    problem in the field, and at the same time teach the secure software development process
                    in freshman and sophomore classes? Moving to the extreme left — shifting security all the
                    way to the beginning of education — means navigating computer science education itself,
                    and its long-standing lack of teaching secure software development. We need quality codes
                    that address safety and cybersecurity, and we need them taught before habits harden.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">Why do other engineering disciplines have fewer problems?</h4>
                <p>
                    That question led to a deeper one: why do civil engineering, mechanical engineering, and
                    electrical engineering seem to have fewer of these problems than computer science? Is it
                    an inherent weakness of the domain — the discrete, non-continuous mathematics of
                    computing, as opposed to the continuous mathematics the other disciplines rely on? Or is
                    it merely a matter of practice — of being a more ethical programmer? Or is it that the
                    older engineering disciplines simply rely more on continuous mathematics, which forces
                    a different kind of rigor? The conference did not settle it. It should not have tried to.
                    It is a question worth sitting with. Definitely traditional engineering is better in
                    addressing safety and hazards.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">Prescription versus democratization</h4>
                <p>
                    A related challenge: the challenge in innovation when you are being too prescriptive in
                    programming — versus the democratization of programming languages and the world of
                    script kiddos. Lock everything down and you strangle innovation; open everything up and
                    you hand powerful tools but very heterogeneous systems in codes and complexity. Finding
                    the line between prescription and democratization is one of the field's live tensions in
                    writing secure software applications.
                </p>

                <h4 className="text-xl font-bold mt-6 mb-3">The older question: risk scores</h4>
                <p>
                    And then the older question, still unanswered: risk scores. How are we going to assess
                    the cyber and safety risks? Is a CVSS score a risk score or a vulnerability score? How
                    are we going to transpose a non-probabilistic cybersecurity risk score into a
                    probabilistic risk score — or is it simply the linkage between the two we are interested
                    in a hazard line item. And how are other industries, such as aviation and transportation,
                    doing better in safety engineering compared to the medical device industry? The question
                    remains pretty open, and it needs more rigor from both academic and industry practitioners.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">What we were missing: the holistic view</h3>
                <p>
                    If there was one gap that ran through the whole two days, it was this: the holistic view.
                    How do we view the problem from end to end — navigating the business needs, the software
                    development life cycle, verification and validation, quality management, regulations, and
                    standards? The list is long, and it needs to be in the same room: PCI, HIPAA, FDA, DoD
                    STIG/ATO, SWE96, TIR 57/97, IEC 60601-1, IEC 62304, IEC 81001-5-1, ISO 14971. We need
                    participants from these standards bodies beside the FDA. Until the people who write the
                    standards sit with the people who build the devices and the people who defend them, the
                    view will stay fragmented.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">A suggestion to the organizers: three tracks</h3>
                <p>
                    CPSS is doing something rare and valuable. Here is one suggestion for making it sharper:
                    give the conference three tracks — Red, Green, and Blue. And we need three days in
                    beautiful San Diego.
                </p>
                <ul className="list-disc pl-6 mb-4 space-y-2">
                    <li><strong>Red</strong> — all academic presentations, labeled as such.</li>
                    <li><strong>Green</strong> — the hybrid: work that sits between academia and industry.</li>
                    <li><strong>Blue</strong> — industry presentations.</li>
                </ul>
                <p>
                    Labeling the tracks this way would let every attendee know, at a glance, which world a
                    talk comes from — and, more importantly, it would make the conversations between those
                    worlds deliberate instead of accidental. The red-green-blue map is, after all, the point
                    of the whole symposium: academia, industry, and the space where they meet.
                </p>
                <p className="italic text-slate-600 mt-8">
                    This article is written and verified by agent Everest muse and Ravi Dhungel
                </p>
            </>
        )
    },
    'estar-cybersecurity-510k': {
        title: 'eSTAR Cybersecurity Deliverables for 510(k) Submissions: The Complete List',
        date: '16 Oct 2026',
        author: 'Ravi Dhungel',
        content: (
            <>
                <p className="lead text-xl text-slate-600 mb-8">
                    Since October 2023, FDA only accepts 510(k)s through eSTAR — and the eSTAR cybersecurity
                    section is prescriptive. Here is every cybersecurity deliverable FDA expects, drawn directly
                    from the current final guidance (February 2026), plus which ones carry statutory weight
                    under Section 524B.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">1. Why eSTAR Changed the Submission Game</h3>
                <p>
                    Before eSTAR, cybersecurity documentation lived wherever the sponsor chose to put it —
                    scattered across software descriptions, risk files, and labeling. eSTAR replaced that freedom
                    with a dedicated Cybersecurity section containing named attachment slots. The consequence is
                    procedural: FDA now runs a <em>technical screening</em> that checks for the presence and
                    formatting of these artifacts before substantive review begins. A missing or malformed
                    attachment is a refuse-to-accept risk, not a deficiency you negotiate later.
                </p>
                <p>
                    The attachment names in eSTAR mirror the documentation recommendations in FDA's final guidance
                    <em> "Cybersecurity in Medical Devices: Quality Management System Considerations and Content of
                    Premarket Submissions"</em> (February 2026 — the current version, which superseded the June 2025
                    edition as a QMSR-alignment update). Appendix 4, Table 1 of that guidance is the authoritative
                    list. What follows is that list, organized the way a submission team actually builds it.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">2. The Statutory Floor: Section 524B</h3>
                <p>
                    Not all fourteen items carry equal weight. Section 524B of the FD&amp;C Act (added December 2022,
                    effective March 2023) makes a subset <em>mandatory</em> for devices meeting the "cyber device"
                    definition — and that explicitly includes 510(k)s (original, special, and abbreviated). The
                    statutory must-haves:
                </p>
                <ul className="list-disc pl-6 mb-4 space-y-2">
                    <li><strong>SBOM</strong> — machine-readable Software Bill of Materials covering commercial, open-source, and off-the-shelf components;</li>
                    <li><strong>Vulnerability monitoring and remediation plans</strong> — processes to monitor, identify, and address postmarket vulnerabilities in a reasonable time, including coordinated vulnerability disclosure;</li>
                    <li><strong>Secure development processes</strong> — documented processes providing reasonable assurance the device and related systems are cybersecure;</li>
                    <li><strong>Updates and patches</strong> — making postmarket updates available on a justified regular cycle, and as soon as possible out-of-cycle for critical vulnerabilities.</li>
                </ul>
                <p>
                    Everything else on the list is guidance-recommended rather than statutory — but in practice,
                    reviewers treat the full set as expected for any device with cybersecurity risk.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">3. The Fourteen Deliverables</h3>

                <h4 className="text-xl font-bold mt-6 mb-3">Risk management core</h4>
                <ul className="list-disc pl-6 mb-4 space-y-2">
                    <li><strong>Cybersecurity Risk Management Report</strong> — the overarching summary: traceability across all security activities, residual-risk justifications, deviations from the plan. <Link to="/templates/risk-management-plan" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Threat Model</strong> (may include architecture views) — structured analysis of how the device system could be compromised: supply chain, manufacturing, deployment, interoperation, maintenance, and decommissioning. State your assumptions and methodology rationale. <Link to="/templates/threat-model" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Cybersecurity Risk Assessment</strong> — threat/vulnerability pairs scored pre- and post-mitigation, with acceptance criteria and the method for transferring security risks into the ISO 14971 safety process. <Link to="/templates/risk-assessment" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                </ul>

                <h4 className="text-xl font-bold mt-6 mb-3">Software transparency</h4>
                <ul className="list-disc pl-6 mb-4 space-y-2">
                    <li><strong>SBOM</strong> — SPDX or CycloneDX JSON with NTIA baseline attributes; statutory for cyber devices. <Link to="/templates/sbom-guide" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Vulnerability Assessment &amp; Software Support</strong> — per-component support status, end-of-support dates, and known vulnerabilities including CISA KEV entries, each with discovery method, impact assessment, and controls. <Link to="/templates/vulnerability-assessment" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Unresolved Anomalies Assessment</strong> — known software defects at submission, each evaluated for security impact (CWE mapping), with criteria and rationale for addressing vs. deferring. <Link to="/templates/unresolved-anomalies" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                </ul>

                <h4 className="text-xl font-bold mt-6 mb-3">Engineering evidence</h4>
                <ul className="list-disc pl-6 mb-4 space-y-2">
                    <li><strong>Traceability</strong> — the chain linking threats → requirements → controls → tests → results. Reviewers follow this chain; breaks in it are findings. <Link to="/templates/traceability-matrix" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Measures &amp; Metrics</strong> — security metrics tracked through development (remediation times, scan coverage, SBOM completeness). <Link to="/templates/security-metrics" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Architecture Views</strong> — at minimum: global system view, multi-patient harm view, updateability/patchability view, and security use case views for safety-relevant functionality. Diagrams plus explanatory text. <Link to="/templates/architecture-views" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Requirements</strong> — security design inputs, requirements, and acceptance criteria across the control categories (authentication, authorization, cryptography, integrity, confidentiality, logging, resiliency, updatability). <Link to="/templates/security-requirements" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Testing</strong> — requirements testing, threat-mitigation testing, vulnerability testing (fuzz, attack surface, SCA, SAST/DAST, credential scans), and penetration testing with tester independence documented. <Link to="/templates/testing-report" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                </ul>

                <h4 className="text-xl font-bold mt-6 mb-3">Transparency and lifecycle</h4>
                <ul className="list-disc pl-6 mb-4 space-y-2">
                    <li><strong>Labeling</strong> — user-facing cybersecurity information: network interfaces, secure configuration, update procedures, end-of-support. <Link to="/templates/labeling" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                    <li><strong>Cybersecurity Management Plans</strong> — postmarket vulnerability monitoring, coordinated disclosure, patch timelines, and customer communication. Statutory for cyber devices. <Link to="/templates/management-plan" className="text-blue-600 hover:text-blue-700 underline">Template</Link></li>
                </ul>

                <h3 className="text-2xl font-bold mt-8 mb-4">4. No 510(k) Carve-Out — It Scales With Risk</h3>
                <p>
                    A common misconception: that the full list applies to PMAs while 510(k)s get a lighter version.
                    The guidance is explicit — each documentation element "is recommended for all premarket
                    submissions for devices with potential cybersecurity risks." What scales is not the submission
                    type but the device's cybersecurity risk: a simple non-connected device needs only limited
                    documentation; a networked, wireless device needs the full set. The "Recommended" vs. "could be
                    helpful" distinction in FDA's table applies only to IDE submissions, not to 510(k) vs. PMA.
                </p>

                <h3 className="text-2xl font-bold mt-8 mb-4">5. From List to Submission</h3>
                <p>
                    Knowing the fourteen items is the easy part; producing them with the traceability reviewers
                    expect is the work. To make that concrete, each deliverable above links to a fill-in template
                    in our <Link to="/templates" className="text-blue-600 hover:text-blue-700 underline">Templates section</Link> —
                    structured around the FDA guidance sections, with per-section instructions on what reviewers
                    look for. Start with the threat model and risk assessment: everything else traces back to them.
                </p>
                <p className="bg-slate-50 border-l-4 border-blue-500 pl-4 py-3 my-4 italic text-slate-700">
                    Reference: FDA final guidance "Cybersecurity in Medical Devices: Quality Management System
                    Considerations and Content of Premarket Submissions" (February 2026), Appendix 4, Table 1.
                    Verify section references against the current guidance before submission — eSTAR attachment
                    names track the guidance.
                </p>
            </>
        )
    }
};

export const ArticleDetail: React.FC = () => {
    const { id } = useParams();
    const article = articleData[id || ''] || {
        title: 'Article Not Found',
        date: 'N/A',
        author: 'Unknown',
        content: <p>The article you are looking for could not be found.</p>
    };

    return (
        <div className="bg-white py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <Link to="/articles" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-8 transition-colors">
                    <ArrowLeft size={20} /> Back to Articles
                </Link>

                <article>
                    <header className="mb-8">
                        <div className="flex items-center gap-4 text-sm text-slate-500 mb-4">
                            <span className="flex items-center gap-1"><Calendar size={16} /> {article.date}</span>
                            <span className="flex items-center gap-1"><User size={16} /> {article.author}</span>
                        </div>
                        <h1 className="text-4xl font-bold text-slate-900 mb-6 leading-tight">
                            {article.title}
                        </h1>
                        {article.image && (
                            <div className="rounded-2xl overflow-hidden mb-8 shadow-lg">
                                <img src={article.image} alt={article.title} className="w-full h-auto" />
                            </div>
                        )}
                    </header>

                    <div className="prose prose-lg prose-slate max-w-none">
                        {article.content}
                    </div>

                    <footer className="mt-16 pt-8 border-t border-slate-200">
                        <p className="text-sm text-slate-500 italic">
                            All the views expressed in the article are personal and do not reflect the views of my previous or current employer.
                        </p>
                    </footer>
                </article>
            </div>
        </div>
    );
};
