import { useAuth0 } from '@auth0/auth0-react';
import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import { Navigate } from 'react-router-dom';

const LoginForm = ({ logged }: { logged: boolean }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { loginWithRedirect } = useAuth0();

    if (logged) {
        return <Navigate to="/" replace />
    }

    return (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
            <div className='surface p-4 w-100' style={{ maxWidth: 420 }}>
                <h1 className="page-title mb-2">Iniciar sesión</h1>
                <p className="page-subtitle mb-2">Inicia sesión utilizando tus credenciales para acceder a las funcionalidades de la página.</p>
                <Form >
                    <Form.Group className="mb-3">
                        <Form.Label>Email </Form.Label>
                        <Form.Control type="text" required placeholder="juanperez@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Contraseña </Form.Label>
                        <Form.Control type="password" required placeholder='********' value={password} onChange={(e) => setPassword(e.target.value)} />
                    </Form.Group>
                    <Button variant="primary" type="submit" className='w-100 mb-2'>Iniciar sesión</Button>
                    <Button variant="light" className='w-100' onClick={() => loginWithRedirect({
                        authorizationParams: { connection: 'google-oauth2' }
                    })}>
                        <i className='bi bi-google me-2'></i>
                        Iniciar sesión con Google</Button>
                </Form>
            </div>
        </div>
    )
}

export default LoginForm;