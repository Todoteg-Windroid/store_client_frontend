import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import addressService, { formatAddress } from '../services/addressService';
import AccountLayout from '../components/AccountLayout';
import Breadcrumb from '../components/Breadcrumb';
import Swal from 'sweetalert2';

const EMPTY_FORM = {
    country: 'Colombia',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    district: '',
};

export default function Addresses() {
    const navigate = useNavigate();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const loadAddresses = useCallback(async () => {
        try {
            const data = await addressService.getAddresses();
            setAddresses(data);
        } catch {
            setError('No se pudieron cargar las direcciones');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (authLoading) return;
        if (!isAuthenticated) { navigate('/login'); return; }
        loadAddresses();
    }, [isAuthenticated, authLoading, navigate, loadAddresses]);

    const openCreateForm = () => {
        setEditingId(null);
        setFormData(EMPTY_FORM);
        setShowForm(true);
        setError('');
    };

    const openEditForm = (addr) => {
        setEditingId(addr.id);
        setFormData({
            country: addr.country || '',
            addressLine1: addr.addressLine1 || '',
            addressLine2: addr.addressLine2 || '',
            city: addr.city || '',
            state: addr.state || '',
            postalCode: addr.postalCode || '',
            district: addr.district || '',
        });
        setShowForm(true);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.country.trim() || !formData.addressLine1.trim() || !formData.city.trim()) {
            setError('País, Dirección y Ciudad son obligatorios');
            return;
        }
        setSaving(true);
        setError('');
        try {
            if (editingId) {
                await addressService.updateAddress(editingId, formData);
            } else {
                await addressService.createAddress(formData);
            }
            setShowForm(false);
            setEditingId(null);
            setFormData(EMPTY_FORM);
            await loadAddresses();
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: editingId ? 'Dirección actualizada' : 'Dirección agregada', showConfirmButton: false, timer: 2000, timerProgressBar: true });
        } catch {
            setError('No se pudo guardar la dirección');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (addr) => {
        const result = await Swal.fire({
            title: '¿Eliminar dirección?',
            text: formatAddress(addr),
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
        });
        if (!result.isConfirmed) return;
        try {
            await addressService.deleteAddress(addr.id);
            await loadAddresses();
        } catch {
            Swal.fire('Error', 'No se pudo eliminar la dirección', 'error');
        }
    };

    const handleSetDefault = async (addr) => {
        try {
            await addressService.setDefaultAddress(addr.id);
            await loadAddresses();
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Dirección predeterminada actualizada', showConfirmButton: false, timer: 2000, timerProgressBar: true });
        } catch {
            Swal.fire('Error', 'No se pudo actualizar la dirección predeterminada', 'error');
        }
    };

    const breadcrumb = (
        <Breadcrumb items={[
            { label: 'Inicio', path: '/', icon: 'fa-solid fa-house text-primary' },
            { label: 'Mis Direcciones' },
        ]} />
    );

    const inputClass = "w-full px-4 py-2 mt-1 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-gray-100 focus:border-primary focus:ring-1 focus:ring-primary";
    const labelClass = "text-sm text-gray-500 dark:text-gray-400";

    if (authLoading || loading) return (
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
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Mis Direcciones</h2>
                    <button
                        onClick={() => showForm ? setShowForm(false) : openCreateForm()}
                        className="px-4 py-2 bg-primary-50 text-primary rounded-lg hover:bg-blue-100 transition"
                    >
                        <i className={`fa-solid ${showForm ? 'fa-xmark' : 'fa-plus'} mr-1`}></i>
                        {showForm ? 'Cancelar' : 'Agregar dirección'}
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded text-sm bg-red-100 text-red-700">{error}</div>
                )}

                {showForm && (
                    <form onSubmit={handleSubmit} className="mb-8 p-5 rounded-lg border border-primary/20 bg-primary/5 dark:bg-primary/10">
                        <h3 className="text-sm font-semibold text-primary mb-4">
                            {editingId ? 'Editar dirección' : 'Nueva dirección'}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}>País *</label>
                                <input type="text" value={formData.country}
                                    onChange={e => setFormData({ ...formData, country: e.target.value })}
                                    className={inputClass} placeholder="Ej: Colombia" required />
                            </div>
                            <div>
                                <label className={labelClass}>Ciudad *</label>
                                <input type="text" value={formData.city}
                                    onChange={e => setFormData({ ...formData, city: e.target.value })}
                                    className={inputClass} placeholder="Ej: Bogotá" required />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Dirección (Línea 1) *</label>
                                <input type="text" value={formData.addressLine1}
                                    onChange={e => setFormData({ ...formData, addressLine1: e.target.value })}
                                    className={inputClass} placeholder="Ej: Carrera 7 #45-23" required />
                            </div>
                            <div className="md:col-span-2">
                                <label className={labelClass}>Dirección (Línea 2) — opcional</label>
                                <input type="text" value={formData.addressLine2}
                                    onChange={e => setFormData({ ...formData, addressLine2: e.target.value })}
                                    className={inputClass} placeholder="Ej: Apto 302, Torre B" />
                            </div>
                            <div>
                                <label className={labelClass}>Estado / Provincia / Departamento</label>
                                <input type="text" value={formData.state}
                                    onChange={e => setFormData({ ...formData, state: e.target.value })}
                                    className={inputClass} placeholder="Ej: Cundinamarca" />
                            </div>
                            <div>
                                <label className={labelClass}>Código postal</label>
                                <input type="text" value={formData.postalCode}
                                    onChange={e => setFormData({ ...formData, postalCode: e.target.value })}
                                    className={inputClass} placeholder="Ej: 110111" />
                            </div>
                            <div>
                                <label className={labelClass}>Barrio / Distrito / Localidad</label>
                                <input type="text" value={formData.district}
                                    onChange={e => setFormData({ ...formData, district: e.target.value })}
                                    className={inputClass} placeholder="Ej: Chapinero" />
                            </div>
                        </div>
                        <div className="mt-5">
                            <button type="submit" disabled={saving}
                                className="px-8 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-600 transition disabled:opacity-50">
                                {saving ? 'Guardando...' : 'Guardar Dirección'}
                            </button>
                        </div>
                    </form>
                )}

                {addresses.length === 0 && !showForm ? (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <i className="fa-solid fa-location-dot text-4xl mb-3 text-gray-300 dark:text-gray-600"></i>
                        <p>Todavía no tenés direcciones guardadas.</p>
                        <p className="text-sm mt-1">Agregá una para agilizar tus compras.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {addresses.map(addr => (
                            <div key={addr.id}
                                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg border transition
                                    ${addr.isDefault
                                        ? 'border-primary/40 bg-primary/5 dark:bg-primary/10'
                                        : 'border-gray-200 dark:border-gray-700'}`}>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <i className="fa-solid fa-location-dot text-primary text-sm"></i>
                                        <span className="font-medium text-gray-800 dark:text-gray-100 text-sm">
                                            {addr.addressLine1}
                                        </span>
                                        {addr.isDefault && (
                                            <span className="text-[10px] uppercase font-bold bg-primary text-white px-2 py-0.5 rounded-full">
                                                Predeterminada
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate">
                                        {formatAddress(addr)}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    {!addr.isDefault && (
                                        <button onClick={() => handleSetDefault(addr)}
                                            title="Marcar como predeterminada"
                                            className="px-3 py-1.5 text-xs text-primary border border-primary/30 rounded-lg hover:bg-primary-50 dark:hover:bg-primary/20 transition">
                                            <i className="fa-regular fa-star mr-1"></i>Predeterminar
                                        </button>
                                    )}
                                    <button onClick={() => openEditForm(addr)}
                                        title="Editar"
                                        className="px-3 py-1.5 text-xs text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                                        <i className="fa-solid fa-pen"></i>
                                    </button>
                                    <button onClick={() => handleDelete(addr)}
                                        title="Eliminar"
                                        className="px-3 py-1.5 text-xs text-red-500 border border-red-200 dark:border-red-900 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition">
                                        <i className="fa-solid fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AccountLayout>
    );
}
