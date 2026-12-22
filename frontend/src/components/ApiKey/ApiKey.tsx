import { ApiError, apiFetch } from '../../api/apiFetch';
import SpinnerComponent from '../Spinner/Spinner';
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import Modal from 'react-bootstrap/Modal';

const COPIED_MESSAGE_MS = 2000;

const ApiKey = () => {
    const { getAccessTokenSilently } = useAuth0();
    const [apiKey, setApiKey] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [generating, setGenerating] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let ignore = false;

        const fetchApiKey = async () => {
            try {
                const token = await getAccessTokenSilently();
                if (!token) {
                    throw new ApiError(401, 'Missing token');
                }
                const user = await apiFetch<{ apiKey?: string }>('/users/me', token);
                if (!ignore) {
                    setApiKey(user.apiKey ?? null);
                    setLoadError(null);
                }
            } catch (err) {
                if (!ignore) {
                    setLoadError(err instanceof ApiError ? err.message : 'No se pudo cargar la API Key.');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        fetchApiKey();
        return () => { ignore = true; };
    }, [getAccessTokenSilently]);

    useEffect(() => {
        if (!copied) {
            return;
        }
        const timeout = setTimeout(() => setCopied(false), COPIED_MESSAGE_MS);
        return () => clearTimeout(timeout);
    }, [copied]);

    const generateApiKey = async () => {
        setGenerating(true);
        setError(null);
        try {
            const token = await getAccessTokenSilently();
            if (!token) {
                throw new ApiError(401, 'Missing token');
            }
            const data = await apiFetch<{ apiKey: string }>('/users/me/api-key', token, 'POST');
            setApiKey(data.apiKey);
            setCopied(false);
            setShowConfirm(false);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'No se pudo generar la API Key.');
        } finally {
            setGenerating(false);
        }
    };

    const copyApiKey = async () => {
        if (!apiKey) {
            return;
        }
        setError(null);
        try {
            await navigator.clipboard.writeText(apiKey);
            setCopied(true);
        } catch {
            setError('No se pudo copiar. Seleccioná la clave y copiala manualmente.');
        }
    };

    const openConfirm = () => {
        setError(null);
        setShowConfirm(true);
    };

    const closeConfirm = () => {
        if (generating) {
            return;
        }
        setError(null);
        setShowConfirm(false);
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">API Key</h1>
                    <p className="page-subtitle">Usala para buscar en tus documentos desde otras aplicaciones.</p>
                </div>
            </div>

            <div className="surface p-4">
                {loading && <SpinnerComponent />}

                {!loading && loadError && <Alert variant="danger" className="mb-0">{loadError}</Alert>}

                {!loading && !loadError && !apiKey && (
                    <div className="empty-state">
                        <i className="bi bi-key"></i>
                        <p>Todavía no generaste una API Key.</p>
                        <Button variant="primary" onClick={generateApiKey} disabled={generating}>
                            {generating ? 'Generando...' : 'Generar API Key'}
                        </Button>
                    </div>
                )}

                {!loading && !loadError && apiKey && (
                    <>
                        <Form.Group controlId="apiKey">
                            <Form.Label>Tu API Key</Form.Label>
                            <InputGroup>
                                <Form.Control
                                    readOnly
                                    value={apiKey}
                                    className="font-monospace"
                                    onFocus={(e) => e.target.select()}
                                />
                                <Button variant="outline-primary" onClick={copyApiKey}>
                                    <i className={`bi ${copied ? 'bi-check-lg' : 'bi-clipboard'} me-2`}></i>
                                    {copied ? 'Copiado' : 'Copiar'}
                                </Button>
                            </InputGroup>
                            <Form.Text>
                                No la compartas: quien la tenga puede buscar en todos tus documentos.
                            </Form.Text>
                        </Form.Group>
                        <Button variant="light" className="mt-3" onClick={openConfirm}>
                            <i className="bi bi-arrow-repeat me-2"></i>Regenerar
                        </Button>
                    </>
                )}

                {error && !showConfirm && <Alert variant="danger" className="mt-3 mb-0">{error}</Alert>}
            </div>

            <Modal show={showConfirm} onHide={closeConfirm} centered>
                <Modal.Header closeButton={!generating}>
                    <Modal.Title>Regenerar API Key</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>La clave actual va a dejar de funcionar de inmediato.</p>
                    <p className="mb-0 text-secondary">
                        Vas a tener que actualizarla en todas las aplicaciones que la usen.
                    </p>
                    {error && <Alert variant="danger" className="mt-3 mb-0">{error}</Alert>}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="light" onClick={closeConfirm} disabled={generating}>Cancelar</Button>
                    <Button variant="danger" onClick={generateApiKey} disabled={generating}>
                        {generating ? 'Generando...' : 'Regenerar'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default ApiKey;
