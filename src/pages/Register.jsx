import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
    const navigate = useNavigate();
    const { register, isAuthenticated } = useAuth();
    const [email, setEmail] = useState('');
    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [address, setAddress] = useState({
        country: 'Colombia',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        district: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const setAddressField = (field) => (e) =>
        setAddress(prev => ({ ...prev, [field]: e.target.value }));

    useEffect(() => {
        if (isAuthenticated) navigate('/account');
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        // La dirección es opcional, pero si se empieza a llenar debe estar completa
        const hasAddress = address.addressLine1.trim() !== '';
        if (hasAddress && (!address.country.trim() || !address.city.trim())) {
            setError('Para guardar la dirección, completá País, Dirección y Ciudad');
            return;
        }
        try {
            await register({
                email, name, password, phoneNumber,
                address: hasAddress ? address : null,
                account: { pointsPerPurchase: 0, isActive: true },
            });
            navigate('/account');
        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrarse');
        }
    };

    const inputClass = "block w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-100 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none transition placeholder-gray-400 dark:placeholder-gray-500";

    return (
        <>
            <div className="container py-4 flex items-center gap-3">
                <Link to="/" className="text-primary text-sm"><i className="fa-solid fa-house"></i></Link>
                <span className="text-xs text-gray-300 dark:text-gray-600"><i className="fa-solid fa-chevron-right"></i></span>
                <p className="text-sm text-gray-500 dark:text-gray-400">Crear Cuenta</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 py-14">
                <div className="container flex items-center justify-center">
                    <div className="max-w-lg w-full bg-white dark:bg-gray-800 p-8 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm">
                        <div className="text-center mb-7">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mt-2">Crear una Cuenta</h2>
                            <p className="text-gray-500 dark:text-gray-400 mt-1.5 text-sm">Registrate para comprar y ver tus pedidos.</p>
                        </div>
                        {error && <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 text-danger border border-red-100 dark:border-red-800 rounded text-sm">{error}</div>}
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Nombre Completo</label>
                                    <input type="text" value={name} onChange={e => setName(e.target.value)} required className={inputClass} placeholder="Tu nombre completo" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Email</label>
                                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className={inputClass} placeholder="tucorreo@dominio.com" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Contraseña</label>
                                    <div className="relative">
                                        <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required className={`${inputClass} pr-12`} placeholder="••••••••" />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 flex items-center justify-center w-11 text-gray-400 dark:text-gray-500 hover:text-primary transition">
                                            <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Teléfono</label>
                                    <input type="tel" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} className={inputClass} placeholder="3001234567" />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Dirección de Envío (opcional)</label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        <div className="md:col-span-2">
                                            <input type="text" value={address.addressLine1} onChange={setAddressField('addressLine1')} className={inputClass} placeholder="Dirección (Ej: Carrera 7 #45-23)" />
                                        </div>
                                        <div className="md:col-span-2">
                                            <input type="text" value={address.addressLine2} onChange={setAddressField('addressLine2')} className={inputClass} placeholder="Apto, suite, torre... (opcional)" />
                                        </div>
                                        <input type="text" value={address.country} onChange={setAddressField('country')} className={inputClass} placeholder="País" />
                                        <input type="text" value={address.city} onChange={setAddressField('city')} className={inputClass} placeholder="Ciudad" />
                                        <input type="text" value={address.state} onChange={setAddressField('state')} className={inputClass} placeholder="Estado / Departamento" />
                                        <input type="text" value={address.postalCode} onChange={setAddressField('postalCode')} className={inputClass} placeholder="Código postal" />
                                        <div className="md:col-span-2">
                                            <input type="text" value={address.district} onChange={setAddressField('district')} className={inputClass} placeholder="Barrio / Distrito (opcional)" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-7">
                                <button type="submit"
                                    className="w-full py-2.5 text-sm text-white bg-primary rounded font-semibold hover:bg-primary-600 transition">
                                    Crear Cuenta
                                </button>
                            </div>
                        </form>
                        <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
                            ¿Ya tenés cuenta? <Link to="/login" className="text-primary font-semibold hover:underline">Inicia Sesión</Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
