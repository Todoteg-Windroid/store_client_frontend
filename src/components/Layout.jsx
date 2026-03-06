import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ChatModal from './Chat/ChatModal';
import ChatBubble from './Chat/ChatBubble';

export default function Layout() {
    return (
        <>
            <Header />
            <Outlet />
            <Footer />
            <ChatModal />
            <ChatBubble />
        </>
    );
}
