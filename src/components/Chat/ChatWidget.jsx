import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, ArrowLeft, Send } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';
import { getAccessToken } from '../../services/api';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

export default function ChatWidget() {
    const { isAuthenticated, user: authUser } = useAuth();
    const {
        connected, contacts, currentChat, messages, unreadCount,
        joinChat, leaveChat, sendMessage
    } = useChat();

    const [open, setOpen] = useState(false);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    if (!isAuthenticated) return null;

    const myEmail = (() => {
        try { return jwtDecode(getAccessToken()).sub; } catch { return null; }
    })();

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        sendMessage(input.trim());
        setInput('');
    };

    const handleClose = () => {
        if (currentChat) leaveChat();
        setOpen(false);
    };

    const handleBack = () => {
        leaveChat();
    };

    const onlineContacts = contacts.filter(c => c.status && c.email !== myEmail);

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {/* Chat Window */}
            {open && (
                <div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
                     style={{ height: '480px' }}>
                    {/* Header */}
                    <div className="bg-black text-white px-4 py-3 flex items-center justify-between shrink-0">
                        {currentChat ? (
                            <>
                                <button onClick={handleBack} className="mr-2 hover:text-gray-300 transition-colors">
                                    <ArrowLeft size={18} />
                                </button>
                                <span className="font-medium text-sm truncate flex-1">
                                    {contacts.find(c => c.email === currentChat)?.name || currentChat}
                                </span>
                            </>
                        ) : (
                            <span className="font-medium text-sm">Chat</span>
                        )}
                        <button onClick={handleClose} className="hover:text-gray-300 transition-colors ml-2">
                            <X size={18} />
                        </button>
                    </div>

                    {/* Body */}
                    {!currentChat ? (
                        /* Contact List */
                        <div className="flex-1 overflow-y-auto">
                            {!connected ? (
                                <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                                    Conectando...
                                </div>
                            ) : onlineContacts.length === 0 ? (
                                <div className="flex items-center justify-center h-full text-gray-400 text-sm px-4 text-center">
                                    No hay usuarios en línea en este momento
                                </div>
                            ) : (
                                <ul className="divide-y divide-gray-100">
                                    {onlineContacts.map(contact => (
                                        <li key={contact.email}
                                            onClick={() => joinChat(contact.email)}
                                            className="px-4 py-3 hover:bg-gray-50 cursor-pointer flex items-center gap-3 transition-colors">
                                            <div className="w-9 h-9 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-medium shrink-0">
                                                {(contact.name || contact.email || '?')[0].toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">
                                                    {contact.name || contact.email}
                                                </p>
                                                <p className="text-xs text-green-600">En línea</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ) : (
                        /* Chat Conversation */
                        <>
                            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 bg-gray-50">
                                {messages.filter(m => m.type === 'CHAT').map((msg, i) => {
                                    const isMine = msg.sender === myEmail;
                                    return (
                                        <div key={msg.id || i}
                                             className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm break-words
                                                ${isMine
                                                    ? 'bg-black text-white rounded-br-md'
                                                    : 'bg-white text-gray-900 border border-gray-200 rounded-bl-md'
                                                }`}>
                                                {msg.content}
                                                {msg.date && (
                                                    <span className={`block text-[10px] mt-1 ${isMine ? 'text-gray-400' : 'text-gray-400'}`}>
                                                        {msg.date}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <form onSubmit={handleSend} className="border-t border-gray-200 px-3 py-2 flex items-center gap-2 bg-white shrink-0">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    placeholder="Escribe un mensaje..."
                                    className="flex-1 text-sm border border-gray-300 rounded-full px-4 py-2 focus:outline-none focus:border-black transition-colors"
                                />
                                <button
                                    type="submit"
                                    disabled={!input.trim()}
                                    className="w-9 h-9 bg-black text-white rounded-full flex items-center justify-center hover:bg-gray-800 disabled:opacity-40 transition-colors shrink-0">
                                    <Send size={16} />
                                </button>
                            </form>
                        </>
                    )}
                </div>
            )}

            {/* Floating Bubble */}
            <button
                onClick={() => setOpen(prev => !prev)}
                className="w-14 h-14 bg-black text-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-800 transition-colors relative">
                <MessageCircle size={24} />
                {unreadCount > 0 && !open && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>
        </div>
    );
}
