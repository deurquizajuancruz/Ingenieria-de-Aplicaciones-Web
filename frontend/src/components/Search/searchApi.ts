import { ApiError, apiFetch } from '../../api/apiFetch';
import type { SearchParams, SearchResponse } from './SearchTypes';

type GetToken = () => Promise<string | undefined>;

export const authGet = async <T>(getToken: GetToken, path: string) => {
    const token = await getToken();
    if (!token) {
        throw new ApiError(401, 'Missing token');
    }
    return apiFetch<T>(path, token);
};

export const searchDocuments = (getToken: GetToken, { q, siteId, jobId, page }: SearchParams) => {
    const query = new URLSearchParams({ q, page: String(page) });
    if (siteId) {
        query.set('siteId', siteId);
    }
    if (jobId) {
        query.set('jobId', jobId);
    }
    return authGet<SearchResponse>(getToken, `/pageDocuments/search?${query}`);
};
