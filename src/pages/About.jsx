import Breadcrumb from '../components/Breadcrumb';

export default function About() {
    return (
        <div className="bg-gray-50 dark:bg-gray-900">
            <Breadcrumb items={[
                { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
                { label: 'Sobre Nosotros' },
            ]} />
            <div className="container py-12">
                <div className="max-w-3xl mx-auto">
                    <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-8 text-center">Sobre Kiogloss</h1>
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-8 space-y-6 text-gray-700 dark:text-gray-300">
                        <p>
                            En <strong className="text-primary">Kiogloss</strong>, nos dedicamos a ofrecer los mejores
                            productos a precios accesibles. Nuestra misión es hacer que cada persona encuentre
                            lo que necesita con la mejor experiencia de compra.
                        </p>
                        <p>
                            Contamos con una amplia selección de productos de diversas categorías,
                            con entrega rápida y atención personalizada.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6">
                            {[
                                { icon: 'fa-gem', title: 'Calidad', text: 'Productos seleccionados de las mejores marcas' },
                                { icon: 'fa-truck-fast', title: 'Envío Rápido', text: 'Entrega a todo el país' },
                                { icon: 'fa-headset', title: 'Soporte', text: 'Atención personalizada 24/7' },
                            ].map((item, i) => (
                                <div key={i} className="text-center p-4 rounded-lg bg-primary-50 dark:bg-primary/20">
                                    <i className={`fa-solid ${item.icon} text-3xl text-primary mb-3`}></i>
                                    <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-1">{item.title}</h3>
                                    <p className="text-sm">{item.text}</p>
                                </div>
                            ))}
                        </div>
                        <p>
                            Gracias por confiar en nosotros. ¡Estamos aquí para ayudarte a encontrar los productos
                            perfectos!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
