import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import NothingToSearch from './NothingToSearch';
import RecentSearches from './RecentSearches';
import SearchBar from './SearchBar';
import SearchFilters from './SearchFilters';
import SearchResultItem from './SearchResultItem';
import SpinnerComponent from '../Spinner/Spinner';
import { authGet, searchDocuments } from './searchApi';
import { useRecentSearches } from './useRecentSearches';
import type { SearchResponse } from './SearchTypes';
import type { Job } from '../Jobs/Job';
import './Search.css';

// Lo que hace falta saber antes de mostrar el buscador:
// si el usuario tiene sitios y qué jobs completados tiene.
interface Catalog {
    hasSites: boolean;
    completedJobs: Job[];
}

// El resultado se guarda junto con la búsqueda que lo pidió (`key`).
// Si la key no coincide con la búsqueda actual, es que la nueva todavía está cargando.
interface SearchState {
    key: string;
    data?: SearchResponse;
    error?: string;
}

const Search = () => {
    const { getAccessTokenSilently, user } = useAuth0();
    // ProtectedRoute espera a que Auth0 termine de cargar, así que acá user ya está.
    const recent = useRecentSearches(user?.sub ?? 'anonymous');

    // La URL es la única fuente de verdad: /search?q=...&siteId=...&jobId=...&page=...
    // Así funcionan el botón "atrás", recargar la página y compartir el link.
    const [searchParams, setSearchParams] = useSearchParams();
    const q = searchParams.get('q')?.trim() ?? '';
    const siteId = searchParams.get('siteId') ?? '';
    const jobId = searchParams.get('jobId') ?? '';
    const page = Math.max(1, Math.floor(Number(searchParams.get('page'))) || 1);

    const [catalog, setCatalog] = useState<Catalog | null>(null);
    const [catalogError, setCatalogError] = useState(false);
    const canSearch = (catalog?.completedJobs.length ?? 0) > 0;

    const requestKey = JSON.stringify([q, siteId, jobId, page]);
    const [state, setState] = useState<SearchState | null>(null);
    const loading = q !== '' && state?.key !== requestKey;

    // Cambia algunos parámetros de la URL y deja el resto. Un valor vacío lo borra.
    const updateParams = (changes: Record<string, string | number | undefined>) => {
        const next = new URLSearchParams(searchParams);
        for (const [name, value] of Object.entries(changes)) {
            if (value === undefined || value === '') next.delete(name);
            else next.set(name, String(value));
        }
        setSearchParams(next);
    };

    // Una búsqueda o un filtro nuevo vuelven a la página 1 (page: undefined).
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

    // Al entrar: sitios y jobs del usuario, en paralelo.
    useEffect(() => {
        let ignore = false;
        Promise.all([
            authGet<unknown[]>(getAccessTokenSilently, '/sites'),
            authGet<Job[]>(getAccessTokenSilently, '/jobs'),
        ])
            .then(([sites, jobs]) => {
                if (ignore) return;
                setCatalog({
                    hasSites: sites.length > 0,
                    completedJobs: jobs.filter((job) => job.state === 'completed'),
                });
            })
            .catch(() => { if (!ignore) setCatalogError(true); });
        return () => { ignore = true; };
    }, [getAccessTokenSilently]);

    // Cada vez que cambia la búsqueda en la URL (y hay algo para buscar).
    useEffect(() => {
        if (!q || !canSearch) return;
        // Si el usuario cambia la búsqueda antes de que llegue la respuesta,
        // se ignora la vieja para que no pise a la nueva.
        let ignore = false;
        searchDocuments(getAccessTokenSilently, { q, siteId: siteId || undefined, jobId: jobId || undefined, page })
            .then((data) => { if (!ignore) setState({ key: requestKey, data }); })
            .catch(() => { if (!ignore) setState({ key: requestKey, error: 'No se pudo realizar la búsqueda. Intentá de nuevo.' }); });
        return () => { ignore = true; };
    }, [q, siteId, jobId, page, requestKey, canSearch, getAccessTokenSilently]);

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
        const data = state?.data;
        if (!data || data.results.length === 0) {
            return (
                <div className="empty-state">
                    <i className="bi bi-search"></i>
                    No se encontraron documentos para «{q}».
                </div>
            );
        }
        return (
            <>
                <div className="search-results">
                    <p className="text-secondary small mt-2 mb-0">
                        {data.total} {data.total === 1 ? 'resultado' : 'resultados'}
                    </p>
                    {data.results.map((result) => (
                        <SearchResultItem key={result._id} result={result} query={q} />
                    ))}
                </div>
                <div className="search-pagination d-flex justify-content-between align-items-center">
                    <span className="text-secondary small">Página {data.page} de {data.totalPages}</span>
                    <div className="d-flex gap-2">
                        <Button variant="light" size="sm" disabled={data.page <= 1}
                            onClick={() => goToPage(data.page - 1)} aria-label="Página anterior">
                            <i className="bi bi-arrow-left"></i>
                        </Button>
                        <Button variant="light" size="sm" disabled={data.page >= data.totalPages}
                            onClick={() => goToPage(data.page + 1)} aria-label="Página siguiente">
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
