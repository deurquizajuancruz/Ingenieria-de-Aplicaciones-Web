import type { ReactNode } from 'react';

// Pasa un carácter a minúscula y sin tilde ("Á" -> "a"). Si eso cambia su largo
// (pasa con muy pocos caracteres), lo deja como está para no correr los índices.
const foldChar = (char: string) => {
    const folded = char.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
    return folded.length === char.length ? folded : char;
};

const fold = (text: string) => [...text].map(foldChar).join('');

// Escapa los caracteres especiales de una regex: así "c++" o "(" se buscan literalmente.
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

interface HighlightProps {
    text: string;
    query: string;
}

// Resalta en `text` cada palabra de `query`, sin importar mayúsculas ni tildes.
// Arma elementos de React en vez de HTML: el texto viene de páginas crawleadas,
// así que nunca se interpreta como HTML (nada de dangerouslySetInnerHTML).
const Highlight = ({ text, query }: HighlightProps) => {
    // Las palabras más largas van primero para que ganen sobre las que contienen.
    const terms = [...new Set(fold(query).split(/\s+/).filter(Boolean))]
        .sort((a, b) => b.length - a.length);

    if (terms.length === 0) {
        return <>{text}</>;
    }

    // Se busca sobre la versión "plegada" del texto, que tiene el mismo largo
    // que la original, y con esos índices se recorta el texto original.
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
