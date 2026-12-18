import type { ReactNode } from 'react';

const foldChar = (char: string) => {
    const folded = char.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    return folded.length === char.length ? folded : char;
};

const fold = (text: string) => [...text].map(foldChar).join('');

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

interface HighlightProps {
    text: string;
    query: string;
}

const Highlight = ({ text, query }: HighlightProps) => {
    const terms = [...new Set(fold(query).split(/\s+/).filter(Boolean))]
        .sort((a, b) => b.length - a.length);

    if (terms.length === 0) {
        return <>{text}</>;
    }

    const pattern = new RegExp(terms.map(escapeRegExp).join('|'), 'g');
    const parts: ReactNode[] = [];
    let last = 0;

    for (const match of fold(text).matchAll(pattern)) {
        const start = match.index;
        const end = start + match[0].length;
        if (start > last) {
            parts.push(text.slice(last, start));
        }
        parts.push(<mark key={start} className="search-highlight">{text.slice(start, end)}</mark>);
        last = end;
    }
    parts.push(text.slice(last));

    return <>{parts}</>;
}

export default Highlight;
