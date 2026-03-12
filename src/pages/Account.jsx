import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import AccountLayout from '../components/AccountLayout';
import Breadcrumb from '../components/Breadcrumb';

export default function Account() {
    const navigate = useNavigate();
    const { isAuthenticated, user, refreshUser, loading: authLoading } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [message, setMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) { navigate('/login'); return; }
        if (!user) {
            refreshUser().then(data => { if (!data) navigate('/login'); });
            return;
        }
        setFormData({
            name: user.name || '',
            email: user.email || '',
            phoneNumber: user.phoneNumber || '',
            street: '',
            streetNumber: '',
            distric: '',
        });
    }, [isAuthenticated, user, authLoading, navigate, refreshUser]);

    const handleSave = async () => {
        setMessage({ text: '', type: '' });
        try {
            await authService.updateUser({
                name: formData.name,
                phoneNumber: formData.phoneNumber,
                address: {
                    street: formData.street,
                    streetNumber: formData.streetNumber,
                    distric: formData.distric,
                },
            });
            setMessage({ text: 'Perfil actualizado correctamente', type: 'success' });
            setIsEditing(false);
            refreshUser();
        } catch {
            setMessage({ text: 'Error al actualizar el perfil', type: 'error' });
        }
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    };

    const breadcrumb = (
        <Breadcrumb items={[
            { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
            { label: 'Mi Cuenta' },
        ]} />
    );

    if (authLoading || !user) return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="flex justify-center items-center h-full min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        </AccountLayout>
    );

    return (
        <AccountLayout breadcrumb={breadcrumb}>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Mi Perfil</h2>
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="px-4 py-2 bg-primary-50 text-primary rounded-lg hover:bg-blue-100 transition"
                    >
                        <i className={`fa-solid ${isEditing ? 'fa-xmark' : 'fa-pen-to-square'} mr-1`}></i>
                        {isEditing ? 'Cancelar' : 'Editar'}
                    </button>
                </div>

                {message.text && (
                    <div className={`mb-4 p-3 rounded text-sm ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {message.text}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm text-gray-500 dark:text-gray-400">Nombre</label>
                        <input
                            type="text"
                            value={formData.name || ''}
                            readOnly={!isEditing}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            className={`w-full px-4 py-2 mt-1 rounded-lg border dark:bg-gray-700 dark:text-gray-100 ${isEditing ? 'border-primary-50 bg-white focus:border-primary focus:ring-1 focus:ring-primary dark:border-gray-600' : 'border-gray-200 bg-gray-50 dark:border-gray-600'}`}
                        />
                    </div>
                    <div>
                        <label className="text-sm text-gray-500 dark:text-gray-400">Email</label>
                        <input
                            type="email"
                            value={formData.email || ''}
                            readOnly
                            className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
                        />
                    </div>
                    <div>
                        <label className="text-sm text-gray-500 dark:text-gray-400">Teléfono</label>
                        <input
                            type="text"
                            value={formData.phoneNumber || ''}
                            readOnly={!isEditing}
                            onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })}
                            className={`w-full px-4 py-2 mt-1 rounded-lg border dark:bg-gray-700 dark:text-gray-100 ${isEditing ? 'border-primary-50 bg-white focus:border-primary focus:ring-1 focus:ring-primary dark:border-gray-600' : 'border-gray-200 bg-gray-50 dark:border-gray-600'}`}
                        />
                    </div>
                    {!isEditing ? (
                        <div>
                            <label className="text-sm text-gray-500 dark:text-gray-400">Dirección</label>
                            <input
                                type="text"
                                value={user.account?.address || ''}
                                readOnly
                                className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300"
                            />
                        </div>
                    ) : (
                        <>
                            <div>
                                <label className="text-sm text-gray-500 dark:text-gray-400">Dirección antigua</label>
                                <input
                                    type="text"
                                    value={user.account?.address || 'Sin dirección'}
                                    readOnly
                                    className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 text-gray-400 dark:text-gray-500 italic"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-sm font-semibold text-primary">Dirección nueva</label>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500 dark:text-gray-400">Calle</label>
                                <input
                                    type="text"
                                    value={formData.street || ''}
                                    onChange={e => setFormData({ ...formData, street: e.target.value })}
                                    className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-100 focus:border-primary focus:ring-1 focus:ring-primary"
                                    placeholder="Ej: Calle 50a"
                                />
                            </div>
                            <div>
                                <label className="text-sm text-gray-500 dark:text-gray-400">Número</label>
                                <input
                                    type="text"
                                    value={formData.streetNumber || ''}
                                    onChange={e => setFormData({ ...formData, streetNumber: e.target.value })}
                                    className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-100 focus:border-primary focus:ring-1 focus:ring-primary"
                                    placeholder="Ej: #19b-22"
                                />
                            </div>
                            <div>
                                <label className="text-sm text-gray-500 dark:text-gray-400">Barrio</label>
                                <input
                                    type="text"
                                    value={formData.distric || ''}
                                    onChange={e => setFormData({ ...formData, distric: e.target.value })}
                                    className="w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-100 focus:border-primary focus:ring-1 focus:ring-primary"
                                    placeholder="Ej: Campestre"
                                />
                            </div>
                        </>
                    )}
                </div>

                {isEditing && (
                    <div className="mt-6">
                        <button
                            onClick={handleSave}
                            className="px-8 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-600 transition"
                        >
                            Guardar Cambios
                        </button>
                    </div>
                )}
            </div>
        </AccountLayout>
    );
}
