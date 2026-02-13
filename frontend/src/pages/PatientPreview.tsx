import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import { User, Calendar, Mail, FileText, MessageSquare, ArrowLeft, AlertCircle, Clock, ShieldCheck } from 'lucide-react';

interface Patient {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    medical_history: string;
    date_of_birth: string;
    triage_level?: string;
    triage_summary?: string;
}

interface ChatMessage {
    id: number;
    role: string;
    content: string;
    timestamp: string;
}

const PatientPreview: React.FC = () => {
    const { patientId } = useParams<{ patientId: string }>();
    const navigate = useNavigate();
    const [patient, setPatient] = useState<Patient | null>(null);
    const [history, setHistory] = useState<ChatMessage[]>([]);
    const [loading, setLoading] = useState(true);

    const handleExportPDF = () => {
        if (!patient) return;

        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        let yPos = 20;

        // Header
        doc.setFontSize(22);
        doc.setTextColor(37, 99, 235); // matches blue-600
        doc.text("Clinical Patient Report", 14, yPos);
        yPos += 10;

        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString('it-IT')}`, 14, yPos);
        yPos += 15;

        // Patient Info Section
        doc.setFontSize(16);
        doc.setTextColor(0);
        doc.text("Patient Information", 14, yPos);
        yPos += 8;
        doc.setLineWidth(0.5);
        doc.line(14, yPos, pageWidth - 14, yPos);
        yPos += 10;

        doc.setFontSize(12);
        doc.text(`Name: ${patient.first_name} ${patient.last_name}`, 14, yPos);
        yPos += 7;
        doc.text(`Email: ${patient.email}`, 14, yPos);
        yPos += 7;
        doc.text(`DOB: ${new Date(patient.date_of_birth).toLocaleDateString('it-IT')}`, 14, yPos);
        yPos += 15;

        // Medical History
        doc.setFontSize(14);
        doc.text("Medical History", 14, yPos);
        yPos += 8;
        doc.setFontSize(11);
        const historyLines = doc.splitTextToSize(patient.medical_history || "No history recorded.", pageWidth - 28);
        doc.text(historyLines, 14, yPos);
        yPos += (historyLines.length * 6) + 10;

        // Chat History Section
        doc.setFontSize(16);
        doc.text("Clinical Chat Archive", 14, yPos);
        yPos += 10;

        history.forEach((msg) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }

            const role = msg.role === 'user' ? 'PATIENT' : 'ASSISTANT AI';
            const time = new Date(msg.timestamp).toLocaleString('it-IT');

            doc.setFontSize(9);
            doc.setTextColor(150);
            doc.text(`${role} - ${time}`, 14, yPos);
            yPos += 5;

            doc.setFontSize(11);
            doc.setTextColor(0);
            const contentLines = doc.splitTextToSize(msg.content, pageWidth - 28);
            doc.text(contentLines, 14, yPos);
            yPos += (contentLines.length * 6) + 8;
        });

        doc.save(`clinical_report_${patient.last_name}_${patient.id}.pdf`);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [patientRes, historyRes] = await Promise.all([
                    axios.get(`http://localhost:5001/api/patients/${patientId}`),
                    axios.get(`http://localhost:5001/api/chat/history/${patientId}`)
                ]);
                setPatient(patientRes.data);
                setHistory(historyRes.data);
            } catch (error) {
                console.error("Error fetching patient preview data:", error);
            } finally {
                setLoading(false);
            }
        };

        if (patientId) fetchData();
    }, [patientId]);

    if (loading) return <div className="p-8 text-center text-gray-500">Loading patient profile...</div>;
    if (!patient) return <div className="p-8 text-center text-red-500">Patient not found.</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <button
                onClick={() => navigate('/doctor/dashboard')}
                className="mb-6 flex items-center text-gray-500 hover:text-blue-600 transition-colors font-medium"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Patient Profile */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="text-center mb-6">
                            <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-2xl mx-auto mb-4 border-4 border-blue-50/50">
                                {patient.first_name.charAt(0)}{patient.last_name.charAt(0)}
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">{patient.first_name} {patient.last_name}</h2>
                            <p className="text-sm text-gray-500 uppercase tracking-widest font-bold mt-1">Patient ID #00{patient.id}</p>
                        </div>

                        <div className="space-y-4 border-t border-gray-50 pt-6">
                            <div className="flex items-center text-sm text-gray-600">
                                <Mail className="w-4 h-4 mr-3 text-gray-400" />
                                {patient.email}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                                <Calendar className="w-4 h-4 mr-3 text-gray-400" />
                                Born: {new Date(patient.date_of_birth).toLocaleDateString()}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <div className="flex items-center mb-4">
                            <FileText className="w-5 h-5 mr-2 text-blue-600" />
                            <h3 className="font-bold text-gray-900">Medical History</h3>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl italic">
                            {patient.medical_history || "No medical history recorded."}
                        </p>
                    </div>

                    {/* AI Triage Analysis */}
                    {patient.triage_level && patient.triage_level !== 'BIANCO' && patient.triage_level !== 'VERDE' && (
                        <div className={`p-6 rounded-2xl border ${patient.triage_level === 'ROSSO' ? 'bg-red-50 border-red-100' :
                            patient.triage_level === 'GIALLO' ? 'bg-yellow-50 border-yellow-100' :
                                'bg-gray-50 border-gray-100'
                            }`}>
                            <div className="flex items-start">
                                <AlertCircle className={`w-5 h-5 mr-3 mt-0.5 ${patient.triage_level === 'ROSSO' ? 'text-red-600' :
                                    patient.triage_level === 'GIALLO' ? 'text-yellow-600' :
                                        'text-gray-600'
                                    }`} />
                                <div>
                                    <h4 className={`text-sm font-bold ${patient.triage_level === 'ROSSO' ? 'text-red-900' :
                                        patient.triage_level === 'GIALLO' ? 'text-yellow-900' :
                                            'text-gray-900'
                                        }`}>
                                        AI Triage: {patient.triage_level}
                                    </h4>
                                    <p className={`text-xs mt-1 ${patient.triage_level === 'ROSSO' ? 'text-red-700' :
                                        patient.triage_level === 'GIALLO' ? 'text-yellow-700' :
                                            'text-gray-700'
                                        }`}>
                                        {patient.triage_summary || "Symptoms require attention."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Safe State Indicator (Optional, but good for feedback) */}
                    {(patient.triage_level === 'VERDE' || patient.triage_level === 'BIANCO') && (
                        <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
                            <div className="flex items-start">
                                <ShieldCheck className="w-5 h-5 text-green-600 mr-3 mt-0.5" />
                                <div>
                                    <h4 className="text-sm font-bold text-green-900">Stable Condition</h4>
                                    <p className="text-xs text-green-700 mt-1">
                                        No urgent symptoms detected by AI analysis.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Chat History */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 h-[70vh] flex flex-col">
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                <MessageSquare className="w-5 h-5 mr-2 text-blue-600" />
                                Clinical Chat Archive
                            </h3>
                            <button
                                onClick={handleExportPDF}
                                className="text-xs font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider px-3 py-1 hover:bg-blue-50 rounded transition-colors"
                            >
                                Export PDF
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {history.length === 0 ? (
                                <div className="text-center text-gray-400 py-12">
                                    No chat history found for this patient.
                                </div>
                            ) : (
                                history.map((msg) => (
                                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[85%] rounded-2xl p-4 ${msg.role === 'user'
                                            ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-100'
                                            : 'bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200'
                                            }`}>
                                            <div className="flex items-center mb-2 opacity-75 text-[10px] font-bold uppercase tracking-widest">
                                                {msg.role === 'user' ? (
                                                    <><User className="w-2.5 h-2.5 mr-1" /> Patient</>
                                                ) : (
                                                    <><Clock className="w-2.5 h-2.5 mr-1" /> Assistant AI</>
                                                )}
                                                <span className="mx-1.5">•</span>
                                                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </div>
                                            <div className="text-sm leading-relaxed whitespace-pre-wrap">
                                                {msg.content}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientPreview;
