import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import ChatWidget from './Chat/ChatWidget';

export default function Layout() {
    return (
        <>
            <Header />
            <Outlet />
            <Footer />
            <ChatWidget />
        </>
    );
}
