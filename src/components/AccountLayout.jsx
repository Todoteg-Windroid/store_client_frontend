import { useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import Swal from 'sweetalert2';

const NAV_ITEMS = [
    { to: '/account',   icon: 'fa-regular fa-user',           label: 'Mi Perfil'          },
    { to: '/addresses', icon: 'fa-solid fa-location-dot',     label: 'Mis Direcciones'    },
    { to: '/orders',    icon: 'fa-solid fa-box',              label: 'Mis Pedidos'        },
    { to: '/wishlist',  icon: 'fa-regular fa-heart',          label: 'Lista de Deseados'  },
];

export default function AccountLayout({ children, breadcrumb }) {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { user, logout, refreshUser } = useAuth();

    const [uploadingImage, setUploadingImage] = useState(false);
    const fileInputRef = useRef(null);

    const handleLogout = () => { logout(); navigate('/login'); };

    const handleImageUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            Swal.fire({ icon: 'error', title: 'Archivo no válido', text: 'Selecciona una imagen', timer: 2000, showConfirmButton: false });
            return;
        }
        setUploadingImage(true);
        const reader = new FileReader();
        reader.onload = async (ev) => {
            try {
                await authService.updateUser({ profileImage: ev.target.result });
                await refreshUser();
                Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Imagen actualizada', showConfirmButton: false, timer: 2000, timerProgressBar: true });
            } catch {
                Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo actualizar la imagen', timer: 2500, showConfirmButton: false });
            } finally {
                setUploadingImage(false);
                if (fileInputRef.current) fileInputRef.current.value = '';
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="bg-gray-50 dark:bg-gray-900">
            {breadcrumb}
            <div className="container py-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
                    {/* Sidebar */}
                    <div className="sticky top-4 self-start bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                        <div className="flex flex-col items-center">
                            <input
                                type="file"
                                ref={fileInputRef}
                                accept="image/*"
                                className="hidden"
                                onChange={handleImageUpload}
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="relative w-20 h-20 rounded-full overflow-hidden group cursor-pointer"
                                disabled={uploadingImage}
                                title="Cambiar foto de perfil"
                            >
                                {user?.profileImage ? (
                                    <img
                                        src={user.profileImage}
                                        alt={user.name}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.style.display = 'none';
                                            e.target.parentElement.querySelector('.fallback')?.classList.remove('hidden');
                                        }}
                                    />
                                ) : null}
                                <div className={`fallback w-full h-full rounded-full bg-gradient-to-r from-primary to-primary-600 flex items-center justify-center text-white text-3xl font-bold ${user?.profileImage ? 'hidden' : ''}`}>
                                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                                </div>
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                                    {uploadingImage ? (
                                        <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                                    ) : (
                                        <i className="fa-solid fa-camera text-white text-lg"></i>
                                    )}
                                </div>
                            </button>
                            <h3 className="mt-4 font-medium text-lg text-gray-800 dark:text-gray-100">{user?.name}</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
                        </div>

                        <nav className="mt-6 space-y-1">
                            {NAV_ITEMS.map(({ to, icon, label }) => {
                                const active = pathname === to;
                                return (
                                    <Link
                                        key={to}
                                        to={to}
                                        className={`flex items-center gap-2 w-full px-4 py-2 rounded font-medium transition
                                            ${active
                                                ? 'bg-primary-50 dark:bg-primary/20 text-primary'
                                                : 'text-gray-600 dark:text-gray-300 hover:bg-primary-50 dark:hover:bg-primary/20 hover:text-primary'
                                            }`}
                                    >
                                        <i className={`${icon} w-4 text-center`}></i>
                                        {label}
                                    </Link>
                                );
                            })}
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 w-full text-left px-4 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition"
                            >
                                <i className="fa-solid fa-right-from-bracket w-4 text-center"></i>
                                Cerrar sesión
                            </button>
                        </nav>
                    </div>

                    {/* Content */}
                    <div className="md:col-span-3 min-h-[400px]">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
}
