import { ApiError, apiFetch } from '../../api/apiFetch.js';
import type { Site } from './Site.js';
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Modal from 'react-bootstrap/Modal';
import Table from 'react-bootstrap/Table';
import { Link } from 'react-router-dom';
import SpinnerComponent from '../Spinner/Spinner';
import './Sites.css';

export interface SiteResponse extends Site {
    _id: string,
    active: boolean,
    createdAt: string,
    updatedAt: string,
    __v: number
}

const convertDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR')
}

const Sites = () => {
    const { getAccessTokenSilently } = useAuth0();
    const [sites, setSites] = useState<SiteResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [siteToToggle, setSiteToToggle] = useState<SiteResponse | null>(null);
    const [showToggle, setShowToggle] = useState(false);
    const [toggling, setToggling] = useState(false);
    const [toggleError, setToggleError] = useState<string | null>(null);

    const openToggle = (site: SiteResponse) => {
        setToggleError(null);
        setSiteToToggle(site);
        setShowToggle(true);
    };

    const closeToggle = () => {
        if (toggling) {
            return;
        }
        setShowToggle(false);
    };

    const confirmToggle = async () => {
        if (!siteToToggle) {
            return;
        }
        setToggling(true);
        setToggleError(null);
        try {
            const token = await getAccessTokenSilently();
            if (!token) {
                throw new ApiError(401, 'Missing token');
            }
            const updated = await apiFetch<SiteResponse>(`/sites/${siteToToggle._id}/change-status`, token, 'PATCH');
            setSites((current) => current.map((site) => site._id === updated._id ? { ...site, ...updated } : site));
            setShowToggle(false);
        } catch (error) {
            setToggleError(error instanceof ApiError ? error.message : 'No se pudo cambiar el estado del sitio.');
        } finally {
            setToggling(false);
        }
    };

    useEffect(() => {
        let ignore = false;
        getAccessTokenSilently()
            .then((token) => {
                if (!token) {
                    throw new ApiError(401, 'Missing token');
                }
                return apiFetch<SiteResponse[]>('/sites', token);
            })
            .then((data) => {
                if (!ignore) {
                    setSites(data);
                }
            })
            .catch((error) => {
                if (!ignore) {
                    setLoadError(error instanceof ApiError ? error.message : 'No se pudieron cargar los sitios.');
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoading(false);
                }
            });
        return () => { ignore = true; };
    }, [getAccessTokenSilently]);

    return (
        <div>
            <div className='page-header'>
                <div>
                    <h1 className="page-title">Mis sitios</h1>
                    <p className="page-subtitle">Sitios registrados para ejecutar jobs de forma periódica.</p>
                </div>
                <Link to="/form" className="btn btn-primary">
                    <i className="bi bi-plus-lg me-2"></i>Registrar sitio
                </Link>
            </div>

            <div className="surface app-table-wrapper">
            <Table hover responsive className="app-table align-middle">
                <thead>
                    <tr>
                        <th scope="col"> Nombre </th>
                        <th scope="col"> URL</th>
                        <th scope="col"> Profundidad</th>
                        <th scope="col"> Frecuencia </th>
                        <th scope="col"> Fecha de Creación </th>
                        <th scope="col"> Jobs </th>
                        <th scope="col"> Activo </th>
                    </tr>
                </thead>
                <tbody>

                    {loading && (
                        <tr>
                            <td colSpan={7} className="py-5">
                                <SpinnerComponent />
                            </td>
                        </tr>
                    )}

                    {!loading && loadError && (
                        <tr>
                            <td colSpan={7}>
                                <Alert variant="danger" className="m-3">{loadError}</Alert>
                            </td>
                        </tr>
                    )}

                    {!loading && !loadError && sites.length === 0 && (
                        <tr>
                            <td colSpan={7} className="empty-state">
                                <i className="bi bi-globe2"></i>
                                No se encontraron sitios
                            </td>
                        </tr>
                    )}

                    {sites.map((site) => {
                        return (
                            <tr key={site._id}>
                                <th scope="row" className="fw-semibold">{site.name}</th>
                                <td>
                                    <a href={site.url} target="_blank" rel="noopener noreferrer" className="url-cell" title={site.url}>{site.url}</a>
                                </td>
                                <td>{site.depth}</td>
                                <td>Cada {site.frequencyHours} horas</td>
                                <td className="text-secondary">{convertDate(site.createdAt)}</td>
                                <td>
                                    <Link to={`/jobs?siteId=${site._id}`} className="btn btn-outline-primary btn-sm text-nowrap">Ver jobs</Link>
                                </td>
                                <td>
                                    <Form.Check
                                        type="switch"
                                        className="site-switch"
                                        id={`site-active-${site._id}`}
                                        checked={site.active}
                                        onChange={() => openToggle(site)}
                                        aria-label={site.active ? `Desactivar ${site.name}` : `Activar ${site.name}`}
                                    />
                                </td>
                            </tr>
                        )
                    }
                    )}
                </tbody>
            </Table>
            </div>

            <Modal show={showToggle} onHide={closeToggle} centered>
                <Modal.Header closeButton={!toggling}>
                    <Modal.Title>
                        {siteToToggle?.active ? 'Desactivar' : 'Activar'} «{siteToToggle?.name}»
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {siteToToggle?.active ? (
                        <>
                            <p>No se van a ejecutar más jobs para este sitio hasta que lo vuelvas a activar.</p>
                            <p className="mb-0 text-secondary">
                                Si hay un job en curso, va a terminar normalmente. Los jobs y documentos
                                ya extraídos se conservan y se pueden seguir consultando.
                            </p>
                        </>
                    ) : (
                        <>
                            <p>Se va a ejecutar un job en el próximo minuto.</p>
                            <p className="mb-0 text-secondary">
                                Después se va a volver a ejecutar cada {siteToToggle?.frequencyHours} horas.
                            </p>
                        </>
                    )}
                    {toggleError && <Alert variant="danger" className="mt-3 mb-0">{toggleError}</Alert>}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="light" onClick={closeToggle} disabled={toggling}>Cancelar</Button>
                    <Button
                        variant={siteToToggle?.active ? 'danger' : 'primary'}
                        onClick={confirmToggle}
                        disabled={toggling}
                    >
                        {toggling ? 'Guardando...' : siteToToggle?.active ? 'Desactivar' : 'Activar'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default Sites;