export interface Site {
    name: string,
    url: string,
    depth: number,
    frequencyHours: number,
    extractor: string,
    resolver?: string,
}