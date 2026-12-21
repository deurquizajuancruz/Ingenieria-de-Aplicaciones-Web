import { ApiError, apiFetch } from '../../api/apiFetch';
import type { SearchResult } from './SearchTypes';

type GetToken = () => Promise<string | undefined>;

export const authGet = async <T>(getToken: GetToken, path: string) => {
    const token = await getToken();
    if (!token) {
        throw new ApiError(401, 'Missing token');
    }
    return apiFetch<T>(path, token);
};

export const searchDocuments = (getToken: GetToken, text: string) => {
    const query = new URLSearchParams({ text });
    return authGet<SearchResult[]>(getToken, `/pageDocuments/search?${query}`);
};
