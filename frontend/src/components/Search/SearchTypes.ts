export interface DocumentData {
    name?: string,
    url?: string,
    description?: string,
    [key: string]: unknown,
}

export interface SearchResult {
    _id: string,
    jobId: string,
    depthLevel: number,
    route: string,
    data: DocumentData,
}

export interface SearchParams {
    q: string,
    siteId?: string,
    jobId?: string,
    page: number,
}

export interface SearchResponse {
    results: SearchResult[],
    page: number,
    totalPages: number,
    total: number,
}
