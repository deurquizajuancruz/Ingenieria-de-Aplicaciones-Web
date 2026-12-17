import { ApiError, apiFetch } from '../../api/apiFetch';
import type { SearchParams, SearchResponse } from './SearchTypes';

type GetToken = () => Promise<string | undefined>;

// Pide el token y hace el GET; tira error si no hay token.
// Recibe la función del token como parámetro (en vez de usar useAuth0 adentro)
// para poder llamarla desde un useEffect sin sumar dependencias.
export const authGet = async <T>(getToken: GetToken, path: string) => {
    const token = await getToken();
    if (!token) throw new ApiError(401, 'Missing token');
    return apiFetch<T>(path, token);
};

// GET /pageDocuments/search?q=...&siteId=...&jobId=...&page=...
// URLSearchParams se encarga de escapar los valores (espacios, tildes, &, etc.).
export const searchDocuments = (getToken: GetToken, { q, siteId, jobId, page }: SearchParams) => {
    const query = new URLSearchParams({ q, page: String(page) });
    if (siteId) query.set('siteId', siteId);
    if (jobId) query.set('jobId', jobId);
    return authGet<SearchResponse>(getToken, `/pageDocuments/search?${query}`);
};
