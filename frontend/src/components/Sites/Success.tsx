import { Link, Navigate, useLocation } from "react-router-dom";

const Success = () => {
    const location = useLocation();
    const name = location.state;

    if (!name) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="flex-grow-1 d-flex align-items-center justify-content-center p-4">
            <div className="surface text-center p-5" style={{ maxWidth: 520 }}>
                <span className="success-icon"><i className="bi bi-check-lg"></i></span>
                <h1 className="page-title mb-2">¡Registro de sitio exitoso!</h1>
                <p className="text-secondary mb-4">
                    <strong className="text-body">{name}</strong> se registró correctamente. La primera ejecución del job se ejecutará a continuación.
                </p>
                <div className="d-flex justify-content-center gap-2">
                    <Link to="/" className="btn btn-light">Volver al inicio</Link>
                    <Link to="/jobs" className="btn btn-primary">Ver jobs</Link>
                </div>
            </div>
        </div>
    );
}

export default Success;
