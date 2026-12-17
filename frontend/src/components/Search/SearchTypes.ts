// Lo que devuelve el extractor del sitio. Como cada usuario escribe el suyo,
// estos campos pueden no estar: por eso son opcionales y se aceptan otros.
export interface DocumentData {
    name?: string,
    url?: string,
    description?: string,
    [key: string]: unknown,
}

// Un documento encontrado (un PageDocument del backend).
export interface SearchResult {
    _id: string,
    jobId: string,
    depthLevel: number,
    route: string,
    data: DocumentData,
}

// Lo que se le va a mandar a GET /pageDocuments/search.
export interface SearchParams {
    q: string,
    siteId?: string,
    jobId?: string,
    page: number,
}

// Lo que va a devolver GET /pageDocuments/search.
export interface SearchResponse {
    results: SearchResult[],
    page: number,
    totalPages: number,
    total: number,
}
