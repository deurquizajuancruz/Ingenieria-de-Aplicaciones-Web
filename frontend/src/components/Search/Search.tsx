import type { Job } from '../Jobs/Job';
import SpinnerComponent from '../Spinner/Spinner';
import NothingToSearch from './NothingToSearch';
import RecentSearches from './RecentSearches';
import { authGet, searchDocuments } from './searchApi';
import SearchBar from './SearchBar';
import SearchFilters from './SearchFilters';
import SearchResultItem from './SearchResultItem';
import type { SearchResult } from './SearchTypes';
import { useRecentSearches } from './useRecentSearches';
import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';
import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { useSearchParams } from 'react-router-dom';
import './Search.css';

interface Catalog {
    hasSites: boolean;
    completedJobs: Job[];
}

interface SearchState {
    key: string;
    results?: SearchResult[];
    error?: string;
}

const PAGE_SIZE = 10;

const latestJobIds = (jobs: Job[]) => {
    const latestBySite = new Map<string, Job>();
    for (const job of jobs) {
        const current = latestBySite.get(job.siteId._id);
        if (!current || job.createdAt > current.createdAt) {
            latestBySite.set(job.siteId._id, job);
        }
    }
    return new Set([...latestBySite.values()].map((job) => job._id));
};

const allowedJobIds = (jobs: Job[], siteId: string, jobId: string) => {
    if (jobId) {
        return new Set([jobId]);
    }
    if (siteId) {
        return latestJobIds(jobs.filter((job) => job.siteId._id === siteId));
    }
    return latestJobIds(jobs);
};

const Search = () => {
    const { getAccessTokenSilently, user } = useAuth0();
    const recent = useRecentSearches(user?.sub ?? 'anonymous');
    const [searchParams, setSearchParams] = useSearchParams();
    const q = searchParams.get('q')?.trim() ?? '';
    const siteId = searchParams.get('siteId') ?? '';
    const jobId = searchParams.get('jobId') ?? '';
    const page = Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1);
    const [catalog, setCatalog] = useState<Catalog | null>(null);
    const [catalogError, setCatalogError] = useState(false);
    const canSearch = (catalog?.completedJobs.length ?? 0) > 0;
    const [state, setState] = useState<SearchState | null>(null);
    const loading = q !== '' && state?.key !== q;

    const updateParams = (changes: Record<string, string | number | undefined>) => {
        const next = new URLSearchParams(searchParams);
        for (const [name, value] of Object.entries(changes)) {
            if (value === undefined || value === '') {
                next.delete(name);
            } else {
                next.set(name, String(value));
            }
        }
        setSearchParams(next);
    };

    const search = (query: string) => {
        recent.add(query);
        updateParams({ q: query, page: undefined });
    };
    const changeSite = (id: string) => updateParams({ siteId: id, jobId: undefined, page: undefined });
    const changeJob = (id: string) => updateParams({ jobId: id, page: undefined });
    const goToPage = (n: number) => {
        updateParams({ page: n === 1 ? undefined : n });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    useEffect(() => {
        let ignore = false;
        Promise.all([
            authGet<unknown[]>(getAccessTokenSilently, '/sites'),
            authGet<Job[]>(getAccessTokenSilently, '/jobs'),
        ])
            .then(([sites, jobs]) => {
                if (ignore) {
                    return;
                }
                setCatalog({
                    hasSites: sites.length > 0,
                    completedJobs: jobs.filter((job) => job.state === 'completed'),
                });
            })
            .catch(() => {
                if (!ignore) {
                    setCatalogError(true);
                }
            });
        return () => { ignore = true; };
    }, [getAccessTokenSilently]);

    useEffect(() => {
        if (!q || !canSearch) {
            return;
        }
        let ignore = false;
        searchDocuments(getAccessTokenSilently, q)
            .then((results) => {
                if (!ignore) {
                    setState({ key: q, results });
                }
            })
            .catch(() => {
                if (!ignore) {
                    setState({ key: q, error: 'No se pudo realizar la búsqueda. Intentá de nuevo.' });
                }
            });
        return () => { ignore = true; };
    }, [q, canSearch, getAccessTokenSilently]);

    const renderResults = () => {
        if (!q) {
            return (
                <div className="empty-state">
                    <i className="bi bi-search"></i>
                    Escribí un término para buscar en tus documentos.
                </div>
            );
        }
        if (loading) {
            return <div className="py-5"><SpinnerComponent /></div>;
        }
        if (state?.error) {
            return <Alert variant="danger" className="m-3">{state.error}</Alert>;
        }
        const allowed = allowedJobIds(catalog?.completedJobs ?? [], siteId, jobId);
        const filtered = (state?.results ?? []).filter((result) => allowed.has(result.jobId));
        if (filtered.length === 0) {
            return (
                <div className="empty-state">
                    <i className="bi bi-search"></i>
                    No se encontraron documentos para «{q}».
                </div>
            );
        }
        const total = filtered.length;
        const totalPages = Math.ceil(total / PAGE_SIZE);
        const currentPage = Math.min(page, totalPages);
        const pageResults = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        return (
            <>
                <div className="search-results">
                    <p className="text-secondary small mt-2 mb-0">
                        {total} {total === 1 ? 'resultado' : 'resultados'}
                    </p>
                    {pageResults.map((result) => (
                        <SearchResultItem key={result._id} result={result} query={q} />
                    ))}
                </div>
                <div className="search-pagination d-flex justify-content-between align-items-center">
                    <span className="text-secondary small">Página {currentPage} de {totalPages}</span>
                    <div className="d-flex gap-2">
                        <Button variant="light" size="sm" disabled={currentPage <= 1}
                            onClick={() => goToPage(currentPage - 1)} aria-label="Página anterior">
                            <i className="bi bi-arrow-left"></i>
                        </Button>
                        <Button variant="light" size="sm" disabled={currentPage >= totalPages}
                            onClick={() => goToPage(currentPage + 1)} aria-label="Página siguiente">
                            <i className="bi bi-arrow-right"></i>
                        </Button>
                    </div>
                </div>
            </>
        );
    };

    const renderContent = () => {
        if (catalogError) {
            return <Alert variant="danger">No se pudieron cargar tus sitios y jobs. Intentá de nuevo más tarde.</Alert>;
        }
        if (!catalog) {
            return <div className="py-5"><SpinnerComponent /></div>;
        }
        if (!canSearch) {
            return <NothingToSearch hasSites={catalog.hasSites} />;
        }
        return (
            <Row className="g-4">
                <Col lg={9}>
                    <div className="surface p-3 mb-4">
                        <SearchBar key={q} initialQuery={q} onSearch={search} />
                        <SearchFilters
                            completedJobs={catalog.completedJobs}
                            siteId={siteId}
                            jobId={jobId}
                            onSiteChange={changeSite}
                            onJobChange={changeJob}
                        />
                    </div>

                    <div className="surface">
                        {renderResults()}
                    </div>
                </Col>

                <Col lg={3}>
                    <RecentSearches items={recent.items} onSelect={search} onClear={recent.clear} />
                </Col>
            </Row>
        );
    };

    return (
        <div>
            <div className='page-header'>
                <div>
                    <h1 className="page-title">Búsqueda</h1>
                    <p className="page-subtitle">Buscá en los documentos extraídos por tus jobs.</p>
                </div>
            </div>

            {renderContent()}
        </div>
    )
}

export default Search;
