import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnalysisResultData, AnalysisSession } from '../types';

interface ProfessionalReportProps {
    session: AnalysisSession;
    clientName?: string;
}

const ProfessionalReport: React.FC<ProfessionalReportProps> = ({ session, clientName }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [includeOptions, setIncludeOptions] = useState({
        summary: true,
        intentions: true,
        psychological: true,
        riskAssessment: true,
        recommendations: true,
        rawData: false,
    });
    const reportRef = useRef<HTMLDivElement>(null);

    const data = session.analysisResult;

    const handlePrint = () => {
        const printContent = reportRef.current;
        if (!printContent) return;

        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>TrueIntent Analysis Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              color: #1e293b;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
              line-height: 1.6;
            }
            .header {
              border-bottom: 2px solid #6366f1;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 24px;
              font-weight: bold;
              color: #6366f1;
            }
            .meta {
              color: #64748b;
              font-size: 12px;
              margin-top: 10px;
            }
            h1 { font-size: 28px; margin-bottom: 10px; }
            h2 {
              font-size: 18px;
              color: #6366f1;
              border-bottom: 1px solid #e2e8f0;
              padding-bottom: 8px;
              margin-top: 30px;
              margin-bottom: 15px;
            }
            h3 { font-size: 14px; color: #334155; margin-bottom: 8px; }
            p { margin-bottom: 10px; }
            .section { margin-bottom: 25px; }
            .badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 9999px;
              font-size: 12px;
              font-weight: 600;
            }
            .badge-green { background: #dcfce7; color: #166534; }
            .badge-yellow { background: #fef9c3; color: #854d0e; }
            .badge-red { background: #fee2e2; color: #991b1b; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .card {
              background: #f8fafc;
              padding: 15px;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            .stat { font-size: 24px; font-weight: bold; color: #6366f1; }
            .label { font-size: 12px; color: #64748b; }
            ul { padding-left: 20px; }
            li { margin-bottom: 5px; }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e2e8f0;
              font-size: 11px;
              color: #94a3b8;
              text-align: center;
            }
            .confidential {
              background: #fef2f2;
              border: 1px solid #fecaca;
              padding: 10px;
              border-radius: 8px;
              font-size: 11px;
              color: #991b1b;
              text-align: center;
              margin-bottom: 20px;
            }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);

        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    };

    const getRiskLevel = () => {
        const dt = data.dark_triad;
        if (!dt) return 'low';
        const avg = (dt.narcissism + dt.machiavellianism + dt.psychopathy) / 3;
        if (avg > 70) return 'critical';
        if (avg > 50) return 'high';
        if (avg > 30) return 'medium';
        return 'low';
    };

    const riskLevel = getRiskLevel();
    const riskBadge = {
        low: 'badge-green',
        medium: 'badge-yellow',
        high: 'badge-red',
        critical: 'badge-red',
    }[riskLevel];

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Generate Report
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
                            onClick={() => setIsOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed inset-4 md:inset-10 lg:inset-20 z-50 bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
                        >
                            {/* Controls */}
                            <div className="bg-slate-100 p-4 border-b flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <h3 className="font-bold text-slate-900">Report Preview</h3>
                                    <div className="flex gap-2">
                                        {Object.entries(includeOptions).map(([key, value]) => (
                                            <label key={key} className="flex items-center gap-1 text-xs text-slate-600">
                                                <input
                                                    type="checkbox"
                                                    checked={value}
                                                    onChange={(e) => setIncludeOptions(prev => ({ ...prev, [key]: e.target.checked }))}
                                                    className="rounded border-slate-300"
                                                />
                                                {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handlePrint}
                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                        </svg>
                                        Print / Save PDF
                                    </button>
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-medium rounded-lg transition-colors"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>

                            {/* Report Preview */}
                            <div className="flex-1 overflow-auto bg-slate-200 p-8">
                                <div ref={reportRef} className="bg-white max-w-3xl mx-auto p-10 shadow-lg rounded-lg">
                                    {/* Header */}
                                    <div className="header">
                                        <div className="logo">TrueIntent Analysis</div>
                                        <h1>Relationship Assessment Report</h1>
                                        <div className="meta">
                                            <p><strong>Client:</strong> {clientName || 'Anonymous'}</p>
                                            <p><strong>Date:</strong> {new Date(session.timestamp).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                            <p><strong>Report ID:</strong> TI-{session.id}</p>
                                            <p><strong>Relationship Type:</strong> {session.relationshipType}</p>
                                        </div>
                                    </div>

                                    {/* Confidential Notice */}
                                    <div className="confidential">
                                        ⚠️ CONFIDENTIAL - This document contains sensitive psychological analysis. Handle with care.
                                    </div>

                                    {/* Risk Summary */}
                                    {includeOptions.riskAssessment && (
                                        <div className="section">
                                            <h2>Risk Assessment</h2>
                                            <div className="grid">
                                                <div className="card">
                                                    <div className="stat">{data.sentiment_score || 0}</div>
                                                    <div className="label">Sentiment Score (-100 to 100)</div>
                                                </div>
                                                <div className="card">
                                                    <span className={`badge ${riskBadge}`}>
                                                        {riskLevel.toUpperCase()} RISK
                                                    </span>
                                                    <div className="label" style={{ marginTop: '8px' }}>Overall Risk Level</div>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Summary */}
                                    {includeOptions.summary && (
                                        <div className="section">
                                            <h2>Executive Summary</h2>
                                            <p>{data.summary}</p>
                                        </div>
                                    )}

                                    {/* Intentions */}
                                    {includeOptions.intentions && data.intentions && (
                                        <div className="section">
                                            <h2>Identified Intentions</h2>
                                            <ul>
                                                {data.intentions.map((intention, i) => (
                                                    <li key={i}>
                                                        <strong>{intention.intention}</strong> (Confidence: {intention.confidence}%)
                                                        <p style={{ marginLeft: '0', color: '#64748b', fontSize: '13px' }}>{intention.explanation}</p>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Psychological Profile */}
                                    {includeOptions.psychological && data.psychological_profile && (
                                        <div className="section">
                                            <h2>Psychological Markers</h2>
                                            <ul>
                                                {data.psychological_profile.filter(p => p.present).map((marker, i) => (
                                                    <li key={i}>
                                                        <strong>{marker.tag}</strong> - Score: {marker.score}%
                                                        <p style={{ marginLeft: '0', color: '#64748b', fontSize: '13px' }}>{marker.example}</p>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Influence & Dark Arts */}
                                    {includeOptions.psychological && data.influence_metrics && data.influence_metrics.length > 0 && (
                                        <div className="section">
                                            <h2 style={{ color: '#7c3aed' }}>Influence & Dark Arts Detected</h2>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                                                {data.influence_metrics.map((metric, i) => (
                                                    <div key={i} style={{ padding: '10px', background: '#f5f3ff', borderLeft: '4px solid #7c3aed' }}>
                                                        <div style={{ fontWeight: 'bold', color: '#5b21b6' }}>{metric.technique}</div>
                                                        <div style={{ fontSize: '12px', color: '#6d28d9' }}>{metric.category} • Confidence: {metric.confidence}%</div>
                                                        <div style={{ fontSize: '12px', fontStyle: 'italic', marginTop: '4px' }}>"{metric.example}"</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Psyche Scanner */}
                                    {includeOptions.psychological && data.psyche_analysis && (
                                        <div className="section">
                                            <h2 style={{ color: '#1e1b4b' }}>Deep Psyche Scan</h2>
                                            {data.psyche_analysis.shadow_archetype && (
                                                <div style={{ marginBottom: '10px' }}>
                                                    <strong>Active Shadow Archetype:</strong> {data.psyche_analysis.shadow_archetype}
                                                </div>
                                            )}
                                            {data.psyche_analysis.cult_risk_score !== undefined && (
                                                <div style={{ marginBottom: '15px' }}>
                                                    <strong>Cult Indoctrination Risk:</strong> {data.psyche_analysis.cult_risk_score}%
                                                </div>
                                            )}
                                            {data.psyche_analysis.mechanisms.length > 0 && (
                                                <ul>
                                                    {data.psyche_analysis.mechanisms.map((mech, i) => (
                                                        <li key={i}>
                                                            <strong>{mech.name}</strong> ({mech.category})
                                                            <p style={{ marginLeft: '0', color: '#64748b', fontSize: '13px' }}>{mech.description}</p>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    )}

                                    {/* Recommendations */}
                                    {includeOptions.recommendations && data.general_advice && (
                                        <div className="section">
                                            <h2>Professional Recommendations</h2>
                                            <ul>
                                                {data.general_advice.map((advice, i) => (
                                                    <li key={i}>{advice}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* Footer */}
                                    <div className="footer">
                                        <p>Generated by TrueIntent Analysis System • {new Date().toISOString()}</p>
                                        <p>This report is for informational purposes only and should not replace professional counseling.</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default ProfessionalReport;
