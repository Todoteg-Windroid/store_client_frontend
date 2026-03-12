import ContactForm from '../components/ContactForm';
import Breadcrumb from '../components/Breadcrumb';

export default function Contact() {
    return (
        <div className="bg-gray-50 dark:bg-gray-900">
            <Breadcrumb items={[
                { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
                { label: 'Contacto' },
            ]} />
            <ContactForm />
        </div>
    );
}
