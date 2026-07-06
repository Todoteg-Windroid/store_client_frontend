import { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { useConfig } from '../../context/ConfigContext';

export default function ChatModal() {
    const {
        chatOpen, connected, messages, productRef, productSent,
        closeChat, sendMessage, getEmailFromToken
    } = useChat();
    const { formatPrice } = useConfig();

    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    if (!chatOpen) return null;

    const myEmail = getEmailFromToken();

    const handleSend = (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        sendMessage(input.trim());
        setInput('');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                 style={{ height: 'min(560px, 85vh)' }}>
                {/* Header */}
                <div className="bg-primary text-white px-4 py-3 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                        <i className="fa-solid fa-headset text-lg"></i>
                        <div className="min-w-0">
                            <p className="font-medium text-sm truncate">Consultar al vendedor</p>
                            {productRef && (
                                <p className="text-xs text-blue-200 truncate">{productRef.title}</p>
                            )}
                        </div>
                    </div>
                    <button onClick={closeChat} className="hover:text-blue-200 transition-colors ml-2 shrink-0">
                        <X size={20} />
                    </button>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-gray-50 dark:bg-gray-900 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent dark:[&::-webkit-scrollbar-track]:bg-white/5 [&::-webkit-scrollbar-thumb]:bg-primary/40 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-primary/70">
                    {!connected && (
                        <div className="flex items-center justify-center py-8 text-gray-400 dark:text-gray-500 text-sm">
                            <i className="fa-solid fa-spinner fa-spin mr-2"></i> Conectando...
                        </div>
                    )}
                    {messages.filter(m => m.type === 'CHAT').map((msg, i) => {
                        const isMine = msg.sender === myEmail;
                        const hasProduct = msg.productName;

                        return (
                            <div key={msg.id || i}
                                 className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] rounded-2xl text-sm break-words
                                    ${isMine
                                        ? 'bg-primary text-white rounded-br-sm'
                                        : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-600 rounded-bl-sm shadow-sm'
                                    }`}>
                                    {/* Product card inside message */}
                                    {hasProduct && (
                                        <div className={`flex gap-3 p-3 ${!isMine ? 'border-b border-gray-100 dark:border-gray-600' : 'border-b border-blue-400/30'}`}>
                                            {msg.productImage && (
                                                <img src={msg.productImage} alt={msg.productName}
                                                     className="w-14 h-14 object-cover rounded-lg shrink-0" />
                                            )}
                                            <div className="min-w-0">
                                                <p className={`font-medium text-xs truncate ${isMine ? 'text-white' : 'text-gray-900 dark:text-gray-100'}`}>
                                                    {msg.productName}
                                                </p>
                                                {msg.variantDetails && (
                                                    <p className={`text-[11px] ${isMine ? 'text-blue-200' : 'text-gray-500 dark:text-gray-400'}`}>
                                                        {msg.variantDetails}
                                                    </p>
                                                )}
                                                <p className={`text-xs font-semibold mt-0.5 ${isMine ? 'text-blue-100' : 'text-primary'}`}>
                                                    {formatPrice(msg.productPrice)}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                    <p className="px-3 py-2">{msg.content}</p>
                                    {msg.date && (
                                        <span className={`block text-[10px] px-3 pb-2 ${isMine ? 'text-blue-200' : 'text-gray-400 dark:text-gray-500'}`}>
                                            {new Date(msg.date).toLocaleString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shrink-0">
                    {/* Product context card (shown until first message sent) */}
                    {productRef && !productSent && (
                        <div className="flex items-center gap-3 px-3 pt-2 pb-1 bg-primary-50 dark:bg-primary/10 border-b border-blue-100 dark:border-primary/30">
                            {productRef.image && (
                                <img src={productRef.image} alt={productRef.title}
                                     className="w-10 h-10 object-cover rounded-md shrink-0" />
                            )}
                            <div className="min-w-0 flex-1">
                                <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">{productRef.title}</p>
                                {productRef.variantDetails && (
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400">{productRef.variantDetails}</p>
                                )}
                            </div>
                            <span className="text-xs font-semibold text-primary shrink-0">
                                {formatPrice(productRef.price)}
                            </span>
                        </div>
                    )}
                    <div className="px-3 py-2 flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder={connected ? "Escribe un mensaje..." : "Reconectando..."}
                        className="flex-1 text-sm border border-gray-300 dark:border-gray-600 rounded-full px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-primary dark:focus:border-primary transition-colors"
                        autoFocus
                        disabled={!connected}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || !connected}
                        className="w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary-600 disabled:opacity-40 transition-colors shrink-0">
                        <Send size={16} />
                    </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
