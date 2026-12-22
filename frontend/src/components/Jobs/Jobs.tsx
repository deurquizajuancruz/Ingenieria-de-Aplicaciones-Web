import { ApiError, apiFetch } from '../../api/apiFetch';
import type { Job } from './Job';
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Form from 'react-bootstrap/Form';
import Spinner from 'react-bootstrap/Spinner';
import Table from 'react-bootstrap/esm/Table';
import { useSearchParams } from 'react-router-dom';
import type { SiteResponse } from '../Sites/Sites';
import JobDocumentsPanel from './JobDocumentsPanel';
import './Jobs.css';

const POLLING_INTERVAL_MS = 3000;

const convertDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR')
}

const formatDuration = (job: Job) => {
    if (!job.finishedAt) {
        return '—';
    }
    const ms = new Date(job.finishedAt).getTime() - new Date(job.createdAt).getTime();
    const seconds = Math.floor(ms / 1000);
    if (seconds < 1) {
        return '< 1s';
    }
    if (seconds < 60) {
        return `${seconds}s`;
    }
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
        return `${minutes}m ${seconds % 60}s`;
    }
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

type SortColumn = 'site' | 'date' | 'pages' | 'documents' | 'state' | 'duration';

const COLUMNS: { column: SortColumn, label: string }[] = [
    { column: 'site', label: 'Sitio' },
    { column: 'date', label: 'Fecha' },
    { column: 'pages', label: 'Páginas' },
    { column: 'documents', label: 'Documentos' },
    { column: 'state', label: 'Estado' },
    { column: 'duration', label: 'Duración' },
];

const STATE_LABELS: Record<Job['state'], string> = {
    'in progress': 'En progreso',
    'completed': 'Completado',
    'failed': 'Fallido',
};

const createdTime = (job: Job) => new Date(job.createdAt).getTime();

const compareJobs = (a: Job, b: Job, column: SortColumn) => {
    const duration = (job: Job) => job.finishedAt ? new Date(job.finishedAt).getTime() - createdTime(job) : -1;

    switch (column) {
        case 'site': return a.siteId.name.localeCompare(b.siteId.name, 'es');
        case 'date': return createdTime(a) - createdTime(b);
        case 'pages': return a.numberPages - b.numberPages;
        case 'documents': return a.amountDocuments - b.amountDocuments;
        case 'state': return STATE_LABELS[a.state].localeCompare(STATE_LABELS[b.state], 'es');
        case 'duration': return duration(a) - duration(b);
    }
};

const Jobs = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { getAccessTokenSilently } = useAuth0();
    const siteId = searchParams.get('siteId') ?? undefined;
    const [jobs, setJobs] = useState<Job[]>([]);
    const [sites, setSites] = useState<SiteResponse[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const [sortColumn, setSortColumn] = useState<SortColumn | null>(null);
    const [ascending, setAscending] = useState(true);
    const sortedJobs = [...jobs].sort((a, b) => {
        const result = sortColumn ? compareJobs(a, b, sortColumn) : 0;
        return (ascending ? result : -result) || createdTime(b) - createdTime(a);
    });
    const selectedJob = jobs.find((job) => job._id === selectedJobId) ?? null;
    const hasJobsInProgress = jobs.some((job) => job.state === 'in progress');

    const handleSort = (column: SortColumn) => {
        if (column !== sortColumn) {
            setSortColumn(column);
            setAscending(true);
        } else if (ascending) {
            setAscending(false);
        } else {
            setSortColumn(null);
        }
    };

    const toggleJob = (job: Job) => {
        setSelectedJobId((current) => (current === job._id ? null : job._id));
    };

    const fetchJobs = async () => {
        const jobFilter: string = siteId ? `?siteId=${siteId}` : '';
        try {
            const token = await getAccessTokenSilently();
            if (!token) {
                throw new ApiError(401, 'Missing token');
            }
            const data = await apiFetch<Job[]>(`/jobs${jobFilter}`, token);
            setJobs(data);
            setError(null);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'No se pudieron cargar los jobs.');
        }
    }

    const fetchUserSites = async () => {
        try {
            const token = await getAccessTokenSilently();
            if (!token) {
                throw new ApiError(401, 'Missing token');
            }
            const data = await apiFetch<SiteResponse[]>('/sites', token);
            setSites(data);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'No se pudieron cargar los sitios.');
        }
    };

    const handleSiteChange = (selectedSiteId: string) => {
        setSelectedJobId(null);
        setSearchParams(selectedSiteId ? { siteId: selectedSiteId } : {});
    };

    useEffect(() => {
        fetchUserSites();
    }, []);

    useEffect(() => {
        fetchJobs();
    }, [siteId]);

    useEffect(() => {
        if (!hasJobsInProgress) {
            return;
        }
        const interval = setInterval(fetchJobs, POLLING_INTERVAL_MS);
        return () => clearInterval(interval);
    }, [hasJobsInProgress, siteId]);

    return (
        <div>
            <div className='page-header'>
                <div>
                    <h1 className="page-title">Ejecuciones de los Jobs</h1>
                    <p className="page-subtitle">Historial de ejecuciones de tus sitios.</p>
                </div>
                <Form.Select
                    aria-label="Filtrar por sitio"
                    value={siteId ?? ''}
                    onChange={(e) => handleSiteChange(e.target.value)}
                    style={{ maxWidth: 260 }}
                >
                    <option value="">Todos los sitios</option>
                    {sites.map((site) => (
                        <option key={site._id} value={site._id}>{site.name}</option>
                    ))}
                </Form.Select>
            </div>

            {error && <Alert variant="danger" className="mb-3">{error}</Alert>}

            <div className="jobs-layout">
                <div className="surface app-table-wrapper">
                    <Table hover responsive className="app-table align-middle">
                        <thead>
                            <tr>
                                {COLUMNS.map(({ column, label }) => {
                                    const active = column === sortColumn;
                                    return (
                                        <th
                                            key={column}
                                            scope="col"
                                            aria-sort={active ? (ascending ? 'ascending' : 'descending') : undefined}
                                        >
                                            <button
                                                type="button"
                                                className={`sort-button ${active ? 'active' : ''}`}
                                                onClick={() => handleSort(column)}
                                            >
                                                {label}
                                                <i
                                                    className={`bi ${!active ? 'bi-arrow-down-up' : ascending ? 'bi-arrow-up' : 'bi-arrow-down'}`}
                                                    aria-hidden="true"
                                                ></i>
                                            </button>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
    
                            {jobs.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="empty-state">
                                        <i className="bi bi-list-task"></i>
                                        No se encontraron jobs.
                                    </td>
                                </tr>
                            )}
    
                            {sortedJobs.map((job) => {
                                return (
                                    <tr
                                        key={job._id}
                                        className={`job-row ${selectedJob?._id === job._id ? 'selected' : ''}`}
                                        onClick={() => toggleJob(job)}
                                        onKeyDown={(e) => e.key === 'Enter' && toggleJob(job)}
                                        tabIndex={0}
                                        aria-selected={selectedJob?._id === job._id}
                                    >
                                        <th scope="row" className="fw-semibold">{job.siteId.name}</th>
                                        <td className="text-secondary">
                                            {convertDate(job.createdAt)}
                                        </td>
                                        <td>{job.numberPages}</td>
                                        <td>{job.amountDocuments}</td>
                                        <td>
                                            <span className={`status ${job.state === 'in progress' ? 'status-progress' :
                                                job.state === 'completed' ? 'status-success' : 'status-danger'}`}>
                                                {STATE_LABELS[job.state]}
                                            </span>
                                        </td>
                                        <td>
                                            {job.state === 'in progress'
                                                ? <Spinner animation="border" size="sm" role="status"><span className="visually-hidden">En progreso</span></Spinner>
                                                : formatDuration(job)}
                                        </td>
                                    </tr>
                                )
                            }
                            )}
                        </tbody>
                    </Table>
                </div>
    
                {selectedJob && (
                    <JobDocumentsPanel job={selectedJob} onClose={() => setSelectedJobId(null)} />
                )}
            </div>


        </div>
    )
}

export default Jobs;