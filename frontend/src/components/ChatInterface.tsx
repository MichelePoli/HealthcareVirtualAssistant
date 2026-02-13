import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Bot, Loader2, Stethoscope, Mail, Camera } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

interface Message {
    id?: number;
    role: 'user' | 'assistant';
    content: string;
    timestamp?: string;
    recommendation?: {
        text: string;
        doctor: {
            id: number;
            first_name: string;
            last_name: string;
            specialization: string;
            email: string;
        };
    };
    triage?: {
        level: 'ROSSO' | 'GIALLO' | 'VERDE' | 'BIANCO';
        reason: string;
        summary: string;
    };
}

const ChatInterface: React.FC = () => {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: 'Hello! I am your healthcare assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        const fetchHistory = async () => {
            if (!user?.id) return;
            try {
                const response = await axios.get(`http://localhost:5001/api/chat/history/${user.id}`);
                if (response.data.length > 0) {
                    setMessages(response.data);
                }
            } catch (error) {
                console.error("Error fetching chat history:", error);
            }
        };
        fetchHistory();
    }, [user?.id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    /**
     * Sends the user's text message to the backend and updates the chat.
     */
    const handleSend = async () => {
        if (!input.trim() || !user) return;

        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Connect to backend API (Port 5001)
            const response = await axios.post('http://localhost:5001/api/chat/ask', {
                message: userMessage.content,
                patient_id: user.id
            });

            const botMessage: Message = {
                role: 'assistant',
                content: response.data.response,
                recommendation: response.data.recommendation,
                triage: response.data.triage
            };
            setMessages(prev => [...prev, botMessage]);
        } catch (error: any) {
            console.error('Error sending message:', error);
            const backendError = error.response?.data?.error;
            const errorMessage: Message = {
                role: 'assistant',
                content: backendError
                    ? `Backend Error: ${backendError}`
                    : 'Sorry, I encountered an error connecting to the server. Please check if the backend is running on port 5001.'
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Handles image/document uploads by sending actual files to the vision-capable backend.
     */
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        // 1. Prepare FormData for real upload
        const formData = new FormData();
        formData.append('file', file);
        formData.append('patient_id', user.id.toString());

        // Add visual "upload" message from user to maintain chat flow
        const userMsg: Message = {
            role: 'user',
            content: `[Uploaded File: ${file.name}]`
        };
        setMessages(prev => [...prev, userMsg]);
        setIsLoading(true);

        try {
            // 2. Real API call to the vision-capable backend
            const response = await axios.post('http://localhost:5001/api/chat/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            const botMessage: Message = {
                role: 'assistant',
                content: response.data.response,
                recommendation: response.data.recommendation,
                triage: response.data.triage
            };
            setMessages(prev => [...prev, botMessage]);
        } catch (error: any) {
            console.error('Error analyzing photo:', error);
            const errorMessage: Message = {
                role: 'assistant',
                content: 'Failed to analyze the image. Please ensure Ollama is running with the "llava" model.'
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => (
                    <div
                        key={index}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`flex items-start max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                                }`}
                        >
                            <div
                                className={`p-2 rounded-full flex-shrink-0 ${msg.role === 'user' ? 'bg-blue-600 ml-2' : 'bg-green-600 mr-2'
                                    }`}
                            >
                                {msg.role === 'user' ? (
                                    <User className="w-5 h-5 text-white" />
                                ) : (
                                    <Bot className="w-5 h-5 text-white" />
                                )}
                            </div>
                            <div
                                className={`p-3 rounded-lg text-sm ${msg.role === 'user'
                                    ? 'bg-blue-100 text-blue-900 rounded-tr-none'
                                    : 'bg-gray-100 text-gray-900 rounded-tl-none'
                                    }`}
                            >
                                <div className="whitespace-pre-wrap">{msg.content}</div>

                                {msg.triage && (
                                    <div className="mt-3 flex flex-col space-y-2">
                                        <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${msg.triage.level === 'ROSSO' ? 'bg-red-100 text-red-800 border-red-200' :
                                            msg.triage.level === 'GIALLO' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
                                                msg.triage.level === 'VERDE' ? 'bg-green-100 text-green-800 border-green-200' :
                                                    'bg-gray-100 text-gray-800 border-gray-200'
                                            }`}>
                                            <span className={`w-2 h-2 rounded-full mr-1.5 ${msg.triage.level === 'ROSSO' ? 'bg-red-500' :
                                                msg.triage.level === 'GIALLO' ? 'bg-yellow-500' :
                                                    msg.triage.level === 'VERDE' ? 'bg-green-500' :
                                                        'bg-gray-400'
                                                }`} />
                                            TRIAGE: {msg.triage.level}
                                        </div>
                                        <p className="text-[11px] text-gray-500 italic">
                                            {msg.triage.summary}
                                        </p>
                                    </div>
                                )}

                                {msg.recommendation && (
                                    <div className="mt-3 p-3 bg-white border border-blue-200 rounded-lg">
                                        <div className="flex items-start">
                                            <div className="bg-blue-100 p-2 rounded-full mr-3">
                                                <Stethoscope className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-semibold text-gray-900 mb-1">
                                                    Recommended Doctor
                                                </h4>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    Dr. {msg.recommendation.doctor.first_name} {msg.recommendation.doctor.last_name}
                                                </p>
                                                <div className="flex items-center text-xs text-blue-600 mb-1">
                                                    <Stethoscope className="w-3 h-3 mr-1" />
                                                    {msg.recommendation.doctor.specialization}
                                                </div>
                                                <div className="flex items-center text-xs text-gray-500">
                                                    <Mail className="w-3 h-3 mr-1" />
                                                    {msg.recommendation.doctor.email}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="flex items-center space-x-2 bg-gray-50 p-3 rounded-lg text-gray-500">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span className="text-xs">Processing...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t bg-white">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSend();
                    }}
                    className="flex items-center space-x-2"
                >
                    <label className="cursor-pointer p-2 text-gray-400 hover:text-blue-600 transition-colors bg-gray-50 rounded-lg border border-gray-200" title="Upload diagnosis/analysis photo">
                        <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={handleFileUpload}
                        />
                        <Camera className="w-5 h-5" />
                    </label>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Describe your symptoms or upload a photo..."
                        className="flex-1 p-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatInterface;
