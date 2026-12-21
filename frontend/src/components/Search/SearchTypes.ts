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
