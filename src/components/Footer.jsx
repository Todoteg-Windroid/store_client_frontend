export default function Footer() {
    return (
        <>
            <footer className="bg-gray-800 pt-14 pb-10">
                <div className="container">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-12 pb-10">
                        <div className="col-span-1 space-y-4">
                            <img src="/assets/images/logo-dark.svg" alt="logo" className="h-6" />
                            <p className="text-gray-400 text-sm">Tu marketplace de confianza.</p>
                            <div className="flex space-x-4">
                                <a href="https://www.tiktok.com/@kiogloss" className="text-gray-400 hover:text-white transition" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-tiktok text-xl"></i></a>
                                <a href="https://www.instagram.com/kio_gloss/?hl=es" className="text-gray-400 hover:text-white transition" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-instagram text-xl"></i></a>
                                <a href="https://api.whatsapp.com/message/X7QVYQOJXRFUA1?autoload=1&app_absent=0" className="text-gray-400 hover:text-white transition" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-whatsapp text-xl"></i></a>
                            </div>
                        </div>

                        <div className="col-span-1">
                            <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-widest mb-4">Redirecciones</h3>
                            <div className="space-y-2">
                                <a href="/" className="text-sm text-gray-400 hover:text-white transition block">Inicio</a>
                                <a href="/shop" className="text-sm text-gray-400 hover:text-white transition block">Productos</a>
                                <a href="/wishlist" className="text-sm text-gray-400 hover:text-white transition block">Lista de deseos</a>
                                <a href="/cart" className="text-sm text-gray-400 hover:text-white transition block">Carrito</a>
                                <a href="/about" className="text-sm text-gray-400 hover:text-white transition block">Sobre Nosotros</a>
                                <a href="/contact" className="text-sm text-gray-400 hover:text-white transition block">Contáctanos</a>
                            </div>
                        </div>

                        <div className="col-span-1">
                            <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-widest mb-4">Tu cuenta</h3>
                            <div className="space-y-2">
                                <a href="/login" className="text-sm text-gray-400 hover:text-white transition block">Inicia Sesión</a>
                                <a href="/register" className="text-sm text-gray-400 hover:text-white transition block">Registrate</a>
                                <a href="/account" className="text-sm text-gray-400 hover:text-white transition block">Cuenta</a>
                            </div>
                        </div>

                        <div className="col-span-1">
                            <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-widest mb-4">Información</h3>
                            <div className="space-y-2">
                                <span className="text-sm text-gray-400 block"><i className="fa-solid fa-location-dot mr-2"></i>Campestre D mz 12 Casa 24</span>
                                <span className="text-sm text-gray-400 block"><i className="fa-regular fa-clock mr-2"></i>Lunes a Domingo de 9 am a 7 pm</span>
                            </div>
                        </div>
                    </div>

                    <div className="w-full pt-6 border-t border-white/10">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d295.49213626279305!2d-75.68478017567728!3d4.829601343349051!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2s!5e0!3m2!1ses-419!2sco!4v1762900268126!5m2!1ses-419!2sco"
                            width="100%" height="200" style={{ border: 0, borderRadius: '8px' }}
                            allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade">
                        </iframe>
                    </div>
                </div>
            </footer>

            <div className="bg-gray-900 py-3">
                <div className="container flex items-center justify-between">
                    <p className="text-gray-500 text-xs">&copy; Kio Gloss - Todos los derechos reservados</p>
                    <img src="/assets/images/methods.png" alt="methods" className="h-5" />
                </div>
            </div>
        </>
    );
}
