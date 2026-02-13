import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MessageSquare, History, User, Bot, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ChatMessage {
    id: number;
    role: string;
    content: string;
    timestamp: string;
}

const ChatHistoryPage: React.FC = () => {
    const { user } = useAuth();
    const [history, setHistory] = useState<ChatMessage[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            if (!user?.id) return;
            try {
                const response = await axios.get(`http://localhost:5001/api/chat/history/${user.id}`);
                setHistory(response.data);
            } catch (error) {
                console.error("Error fetching chat history:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [user?.id]);

    if (loading) return <div className="p-8 text-center text-gray-500">Fetching chat history...</div>;

    const groupMessagesByDate = () => {
        const groups: { [key: string]: ChatMessage[] } = {};
        history.forEach(msg => {
            const date = new Date(msg.timestamp).toLocaleDateString('en-US', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            });
            if (!groups[date]) groups[date] = [];
            groups[date].push(msg);
        });
        return groups;
    };

    const groupedHistory = groupMessagesByDate();

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                <History className="mr-2 text-blue-600" />
                Chat History
            </h2>

            {history.length === 0 ? (
                <div className="bg-white p-8 rounded-xl shadow-md text-center border border-gray-100">
                    <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No saved conversations yet.</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {Object.entries(groupedHistory).reverse().map(([date, messages]) => (
                        <div key={date}>
                            <div className="flex items-center mb-4">
                                <div className="flex-1 border-t border-gray-200"></div>
                                <span className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {date}
                                </span>
                                <div className="flex-1 border-t border-gray-200"></div>
                            </div>

                            <div className="space-y-4">
                                {messages.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm flex items-start ${msg.role === 'user'
                                            ? 'bg-blue-600 text-white rounded-tr-none'
                                            : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                            }`}>
                                            <div className={`mt-0.5 ${msg.role === 'user' ? 'order-last ml-2' : 'order-first mr-2'}`}>
                                                {msg.role === 'user'
                                                    ? <User className="w-4 h-4 opacity-70" />
                                                    : <Bot className="w-4 h-4 text-blue-600" />
                                                }
                                            </div>
                                            <div>
                                                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                                                <span className={`text-[10px] mt-1 block ${msg.role === 'user' ? 'text-blue-200' : 'text-gray-400'
                                                    }`}>
                                                    {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ChatHistoryPage;
