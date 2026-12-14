import { useAuth0 } from '@auth0/auth0-react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import { Navigate } from 'react-router-dom';

const LoginForm = ({ logged }: { logged: boolean }) => {
    const { loginWithRedirect, error } = useAuth0();

    if (logged) {
        return <Navigate to="/" replace />
    }

    return (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
            <div className='surface p-4 w-100 text-center' style={{ maxWidth: 420 }}>
                <span className="brand-mark mb-3" style={{ width: 56, height: 56, fontSize: '1.6rem', borderRadius: 16 }}>
                    <i className="bi bi-search"></i>
                </span>
                <h1 className="page-title mb-2">Bienvenido a Search Service</h1>
                <p className="page-subtitle mb-4">Iniciá sesión para gestionar tus sitios y búsquedas.</p>

                <Button variant="light" size="lg" className='w-100' onClick={() => loginWithRedirect({
                    authorizationParams: { connection: 'google-oauth2' }
                })}>
                    <i className='bi bi-google me-2'></i>
                    Iniciar sesión con Google
                </Button>

                {error &&
                    <Alert variant="danger" className="mt-3 mb-0 text-start">
                        No se pudo iniciar sesión. Intentá de nuevo.
                    </Alert>
                }
            </div>
        </div>
    )
}

export default LoginForm;
