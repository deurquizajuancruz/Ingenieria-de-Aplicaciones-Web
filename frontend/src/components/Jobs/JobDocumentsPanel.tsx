import { ApiError, apiFetch } from '../../api/apiFetch';
import type { SearchResult } from '../Search/SearchTypes';
import type { Job } from './Job';
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import Spinner from 'react-bootstrap/Spinner';

interface JobDocumentsPanelProps {
    job: Job;
    onClose: () => void;
}

const displayPath = (route: string) => {
    try {
        const url = new URL(route);
        return decodeURIComponent(url.pathname + url.search);
    } catch {
        return route;
    }
};

const hasContent = (value: unknown): boolean => {
    if (value === null || value === undefined) {
        return false;
    }
    if (typeof value === 'string') {
        return value.trim() !== '';
    }
    if (typeof value === 'object') {
        return Object.keys(value).length > 0;
    }
    return true;
};

const formatValue = (value: unknown) => {
    if (typeof value === 'object') {
        return JSON.stringify(value, null, 2);
    }
    return String(value);
};

const JobDocumentsPanel = ({ job, onClose }: JobDocumentsPanelProps) => {
    const { getAccessTokenSilently } = useAuth0();
    const [documents, setDocuments] = useState<SearchResult[]>([]);
    const [loadedJobId, setLoadedJobId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [openDocumentId, setOpenDocumentId] = useState<string | null>(null);
    const loading = loadedJobId !== job._id;

    const toggleDocument = (documentId: string) => {
        setOpenDocumentId((current) => (current === documentId ? null : documentId));
    };

    useEffect(() => {
        let ignore = false;

        const fetchDocuments = async () => {
            try {
                const token = await getAccessTokenSilently();
                if (!token) {
                    throw new ApiError(401, 'Missing token');
                }
                const data = await apiFetch<SearchResult[]>(`/pageDocuments?jobId=${job._id}`, token);
                if (!ignore) {
                    setDocuments(data);
                    setError(null);
                    setLoadedJobId(job._id);
                }
            } catch (err) {
                if (!ignore) {
                    setError(err instanceof ApiError ? err.message : 'No se pudieron cargar los documentos.');
                    setLoadedJobId(job._id);
                }
            }
        };

        fetchDocuments();
        return () => {
            ignore = true;
        };
    }, [job._id, job.amountDocuments, getAccessTokenSilently]);

    return (
        <aside className="job-panel surface">
            <div className="job-panel-header">
                <div>
                    <h2 className="job-panel-title">
                        {job.siteId.name} · {new Date(job.createdAt).toLocaleDateString('es-AR')}
                    </h2>
                    {!loading && !error && (
                        <span className="job-panel-subtitle">{documents.length} documentos extraídos</span>
                    )}
                </div>
                <button type="button" className="btn-close" aria-label="Cerrar" onClick={onClose}></button>
            </div>

            {loading && (
                <div className="job-panel-empty">
                    <Spinner animation="border" size="sm" role="status">
                        <span className="visually-hidden">Cargando...</span>
                    </Spinner>
                </div>
            )}

            {!loading && error && <div className="job-panel-empty text-danger">{error}</div>}

            {!loading && !error && documents.length === 0 && (
                <div className="job-panel-empty">Este job no tiene documentos.</div>
            )}

            {!loading && !error && documents.length > 0 && (
                <ul className="job-panel-list">
                    {documents.map((document) => {
                        const data = document.data ?? {};
                        const fields = Object.entries(data).filter(([, value]) => hasContent(value));
                        const isOpen = openDocumentId === document._id;
                        const detailId = `document-data-${document._id}`;

                        return (
                            <li key={document._id} className="job-panel-item">
                                <button
                                    type="button"
                                    className="job-panel-item-toggle"
                                    aria-expanded={isOpen}
                                    aria-controls={isOpen ? detailId : undefined}
                                    onClick={() => toggleDocument(document._id)}
                                >
                                    <span className="job-panel-item-title">
                                        {typeof data.name === 'string' && data.name
                                            ? data.name
                                            : displayPath(document.route)}
                                    </span>
                                    <i className={`bi ${isOpen ? 'bi-chevron-up' : 'bi-chevron-down'}`}></i>
                                </button>
                                <a
                                    href={document.route}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="job-panel-item-route"
                                    title={document.route}
                                >
                                    {displayPath(document.route)}
                                </a>
                                <span className="job-panel-item-level">Nivel {document.depthLevel + 1}</span>

                                {isOpen && (
                                    <dl id={detailId} className="job-panel-data">
                                        {fields.length === 0 && <dd>Sin datos extraídos.</dd>}
                                        {fields.map(([field, value]) => (
                                            <div key={field}>
                                                <dt>{field}</dt>
                                                <dd>{formatValue(value)}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </aside>
    );
};

export default JobDocumentsPanel;
