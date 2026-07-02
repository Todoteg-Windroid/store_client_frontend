import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const navigate = useNavigate();
    const { login, isAuthenticated } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated) navigate('/account');
    }, [isAuthenticated, navigate]);

    const getErrorMessage = (err) => {
        // Sin respuesta del servidor: problema de red o backend caído
        if (!err.response) return 'No pudimos conectar con el servidor. Verifica tu conexión e intenta de nuevo.';
        // El backend envía mensajes descriptivos: credenciales, cuenta desactivada, etc.
        if (err.response.data?.message) return err.response.data.message;
        if (err.response.status === 401) return 'Email o contraseña incorrectos';
        return 'Ocurrió un error al iniciar sesión. Intenta de nuevo.';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
            navigate('/account');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="container py-4 flex items-center gap-3">
                <Link to="/" className="text-primary text-sm"><i className="fa-solid fa-house"></i></Link>
                <span className="text-xs text-gray-300 dark:text-gray-600"><i className="fa-solid fa-chevron-right"></i></span>
                <p className="text-sm text-gray-500 dark:text-gray-400">Iniciar Sesión</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 py-14">
                <div className="container flex items-center justify-center">
                    <div className="max-w-md w-full bg-white dark:bg-gray-800 p-8 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mt-2">Inicia Sesión</h2>
                            <p className="text-gray-500 dark:text-gray-400 mt-1.5 text-sm">Bienvenido de nuevo</p>
                        </div>
                        {error && (
                            <div role="alert" className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 text-danger border border-red-100 dark:border-red-800 rounded text-sm flex items-start gap-2">
                                <i className="fa-solid fa-circle-exclamation mt-0.5"></i>
                                <span>{error}</span>
                            </div>
                        )}
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-5">
                                <div>
                                    <label htmlFor="email" className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Email</label>
                                    <input
                                        type="email" id="email" value={email}
                                        onChange={e => setEmail(e.target.value)} required
                                        className="block w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-100 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none transition placeholder-gray-400 dark:placeholder-gray-500"
                                        placeholder="tucorreo@dominio.com"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="password" className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5 block">Contraseña</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'} id="password"
                                            value={password} onChange={e => setPassword(e.target.value)} required
                                            className="block w-full px-4 py-2.5 text-sm text-gray-700 dark:text-gray-100 bg-gray-50 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none transition pr-12 placeholder-gray-400 dark:placeholder-gray-500"
                                            placeholder="••••••••"
                                        />
                                        <button type="button" onClick={() => setShowPassword(!showPassword)}
                                            className="absolute inset-y-0 right-0 flex items-center justify-center w-11 text-gray-400 dark:text-gray-500 hover:text-primary transition">
                                            <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-7">
                                <button type="submit" disabled={loading}
                                    className="w-full py-2.5 text-sm text-white bg-primary rounded font-semibold hover:bg-primary-600 transition disabled:opacity-60 disabled:cursor-not-allowed">
                                    {loading ? (
                                        <span className="inline-flex items-center gap-2">
                                            <span className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                                            Ingresando...
                                        </span>
                                    ) : 'Ingresar'}
                                </button>
                            </div>
                        </form>
                        <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
                            ¿No tenés cuenta? <Link to="/register" className="text-primary font-semibold hover:underline">Registrate</Link>
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
