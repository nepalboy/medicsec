import React from 'react';
import { LayoutTemplate, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { worksheetTemplates, estarTemplates } from '../../data/content';


export const Templates: React.FC = () => {
    return (
        <div className="bg-white py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h1 className="text-4xl font-bold text-slate-900 mb-4">Security Templates</h1>
                    <p className="text-xl text-slate-600 max-w-3xl mx-auto">
                        Accelerate your compliance with ready-to-use templates for medical device security documentation.
                    </p>
                </div>

                <div className="grid gap-6 max-w-4xl mx-auto">
                    {worksheetTemplates.map((template, index) => (
                        <div key={index} className="flex items-center justify-between bg-slate-50 p-6 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors">
                            <div className="flex items-center gap-4">
                                <LayoutTemplate className="text-pink-500" />
                                <span className="font-medium text-slate-900 text-lg">{template.title}</span>
                            </div>
                            <Link to={template.link} className="flex items-center gap-2 text-blue-600 font-medium hover:text-blue-800 transition-colors">
                                <Download size={20} /> Open Template
                            </Link>
                        </div>
                    ))}
                </div>

                <div className="text-center mt-16 mb-8">
                    <h2 className="text-3xl font-bold text-slate-900 mb-4">eSTAR Cybersecurity Templates</h2>
                    <p className="text-lg text-slate-600 max-w-3xl mx-auto">
                        Fill-in templates for every cybersecurity deliverable in FDA's February 2026 guidance
                        ("Cybersecurity in Medical Devices: Quality Management System Considerations and Content
                        of Premarket Submissions") — structured around the guidance sections reviewers expect.
                        See the companion article <Link to="/articles/estar-cybersecurity-510k" className="text-blue-600 hover:text-blue-700 underline">eSTAR Cybersecurity Deliverables for 510(k) Submissions</Link>.
                    </p>
                </div>

                <div className="grid gap-6 max-w-4xl mx-auto">
                    {estarTemplates.map((template, index) => (
                        <div key={index} className="flex items-center justify-between bg-slate-50 p-6 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors">
                            <div className="flex items-center gap-4">
                                <LayoutTemplate className="text-pink-500" />
                                <span className="font-medium text-slate-900 text-lg">{template.title}</span>
                            </div>
                            <Link to={template.link} className="flex items-center gap-2 text-blue-600 font-medium hover:text-blue-800 transition-colors">
                                <Download size={20} /> Open Template
                            </Link>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
