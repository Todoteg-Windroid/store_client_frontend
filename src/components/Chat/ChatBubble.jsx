import { MessageCircle } from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';

export default function ChatBubble() {
    const { hasContacted, chatOpen, openChat, connected } = useChat();
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated || !hasContacted || chatOpen) return null;

    return (
        <button
            onClick={openChat}
            className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-primary text-white rounded-full shadow-lg
                       hover:bg-primary-600 transition-all hover:scale-105 flex items-center justify-center"
            title="Chat con vendedor"
        >
            <MessageCircle size={24} />
            {connected && (
                <span className="absolute top-1 right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></span>
            )}
        </button>
    );
}
