import Highlight from './Highlight';
import type { SearchResult } from './SearchTypes';

// Muestra la URL sin "https://" ni "www.", como en el mockup.
const displayUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '');

interface SearchResultItemProps {
    result: SearchResult;
    query: string;
}

const SearchResultItem = ({ result, query }: SearchResultItemProps) => {
    const { route, data } = result;

    return (
        <article className="search-result">
            <span className="search-result-url" title={route}>
                <Highlight text={displayUrl(route)} query={query} />
            </span>
            <h2 className="search-result-title">
                <a href={route} target="_blank" rel="noopener noreferrer">
                    <Highlight text={data.name ?? displayUrl(route)} query={query} />
                </a>
            </h2>
            {data.description
                ? <p className="search-result-description"><Highlight text={data.description} query={query} /></p>
                : <p className="search-result-description fst-italic">Sin descripción.</p>}
        </article>
    );
}

export default SearchResultItem;
