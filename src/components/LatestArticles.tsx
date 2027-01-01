import React from 'react';
import { Calendar, User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const LatestArticles: React.FC = () => {
    return (
        <section id="articles" className="py-20 bg-white border-t border-slate-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Latest Insights</h2>
                        <p className="text-slate-600">Recent articles and updates from the blog.</p>
                    </div>
                    <Link to="/articles" className="hidden md:flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition-colors">
                        View all articles <ArrowRight size={20} />
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                    {/* Featured Article */}
                    <Link to="/articles/cyber-safety-dilemma" className="group cursor-pointer block">
                        <div className="relative overflow-hidden rounded-2xl mb-6 bg-slate-100 aspect-[16/9] shadow-md">
                            {/* Article image */}
                            <img 
                                src="images/articles/cyber-safety-viz.png" 
                                alt="Cybersecurity vs Safety Linkage"
                                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent"></div>
                            <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-full text-sm font-bold text-blue-700 uppercase tracking-wider shadow-sm">
                                Featured
                            </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-500 mb-3">
                            <span className="flex items-center gap-1"><Calendar size={14} /> 24 Apr 2026</span>
                            <span className="flex items-center gap-1"><User size={14} /> Ravi Dhungel</span>
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                            Transposing Cybersecurity-to-Safety Risks in Medical Devices: The Dilemma of Mathematical Conversion vs. Judgmental Linkage
                        </h3>
                        <p className="text-slate-600 leading-relaxed mb-4">
                            Exploring why cybersecurity and safety risk management must remain distinct yet coordinated processes, avoiding the pitfalls of mathematical fusion through the linkage-based integration model...
                        </p>
                        <span className="inline-flex items-center gap-2 text-blue-600 font-medium group-hover:gap-3 transition-all">
                            Read Article <ArrowRight size={16} />
                        </span>
                    </Link>

                    {/* Secondary List */}
                    <div className="space-y-8">
                        {[
                            {
                                title: "How I Designed My First Multi-Agent System",
                                date: "01 Jan 2027",
                                link: "/articles/how-i-designed-my-first-multi-agent-system",
                                excerpt: "From a 2015 IBM multiagent framework to building Ask Everest in one day: a grounded Cloudflare Worker + Gemini agent serving two websites, with agent RBAC and least-privilege controls.",
                                technical: true
                            },
                            {
                                title: "In Pursuit of the Most Beautiful Conference Venue: Cyber Patient Safety Symposium (CPSS) 2026",
                                date: "29 Oct 2026",
                                link: "/articles/cpss-2026",
                                excerpt: "Two days in La Jolla: AI misreading a medical image during simulation, security and quality debt, the open CVSS risk-score question, the missing holistic view — and a proposal for three tracks: Red, Green, and Blue."
                            },
                            {
                                title: "eSTAR Cybersecurity Deliverables for 510(k) Submissions",
                                date: "16 Oct 2026",
                                link: "/articles/estar-cybersecurity-510k",
                                excerpt: "Every cybersecurity deliverable FDA expects in an eSTAR 510(k) — from the February 2026 guidance, with Section 524B must-haves and a fill-in template for each document."
                            },
                            {
                                title: "AI Safety Challenges for Medical Devices",
                                date: "15 Oct 2026",
                                link: "/articles/ai-safety-challenges",
                                excerpt: "Quality management strain, a third category of failure, and the technical limits of AI in safety-critical devices."
                            },
                            {
                                title: "How to Code Sign, Step by Step",
                                date: "16 Sep 2026",
                                link: "/code-signing/",
                                excerpt: "Encryption and code signing, step by step — hashing, GPG commands, private-key protection, diagram, and a tamper demo.",
                                technical: true,
                                external: true
                            },
                            {
                                title: "Evolving Risk Paradigms",
                                date: "02 Nov 2025",
                                link: "/articles/evolving-risk",
                                excerpt: "The convergence of digital technologies and clinical functionality in modern medical devices."
                            },
                            {
                                title: "Cyber Medical Device",
                                date: "15 Oct 2024",
                                link: "/articles/print/cybermedicaldevice-1",
                                excerpt: "Insights into the cybersecurity challenges facing modern medical devices."
                            },
                            {
                                title: "Saluki",
                                date: "10 Sep 2024",
                                link: "/articles/print/saluki",
                                excerpt: "Exploring the intersection of technology and healthcare security."
                            },
                            {
                                title: "Academic Tourism",
                                date: "22 Aug 2024",
                                link: "/articles/print/academic-tourism",
                                excerpt: "A perspective on academic tourism in the context of global healthcare."
                            }
                        ].map((article, index) => {
                            const cardClass = "group cursor-pointer block border-b border-slate-100 pb-8 last:border-0";
                            const cardInner = (
                                <>
                                    <div className="flex items-center gap-4 text-sm text-slate-500 mb-2">
                                        <span className="flex items-center gap-1"><Calendar size={14} /> {article.date}</span>
                                        {(article as any).technical && (
                                            <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-bold uppercase">Technical</span>
                                        )}
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                                        {article.title}
                                    </h3>
                                    <p className="text-slate-600 text-sm mb-3">
                                        {article.excerpt}
                                    </p>
                                    <span className="inline-flex items-center gap-2 text-blue-600 text-sm font-medium">
                                        Read Article <ArrowRight size={14} />
                                    </span>
                                </>
                            );
                            return (article as any).external ? (
                                <a key={index} href={article.link} className={cardClass}>{cardInner}</a>
                            ) : (
                                <Link key={index} to={article.link} className={cardClass}>{cardInner}</Link>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-8 text-center md:hidden">
                    <Link to="/articles" className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition-colors">
                        View all articles <ArrowRight size={20} />
                    </Link>
                </div>
            </div>
        </section>
    );
};
