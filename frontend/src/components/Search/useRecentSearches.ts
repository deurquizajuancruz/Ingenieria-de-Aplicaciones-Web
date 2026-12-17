import { useState } from 'react';

const MAX_RECENT = 5;

// Una lista por usuario: si en la misma compu entra otra persona, no ve las búsquedas del anterior.
const storageKey = (userId: string) => `recentSearches:${userId}`;

// localStorage puede tener cualquier cosa (o estar bloqueado): si no es una
// lista de strings válida, se arranca de cero en vez de romper la pantalla.
const read = (key: string): string[] => {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
        return Array.isArray(value)
            ? value.filter((item): item is string => typeof item === 'string').slice(0, MAX_RECENT)
            : [];
    } catch {
        return [];
    }
};

const write = (key: string, items: string[]) => {
    try {
        if (items.length === 0) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(items));
    } catch {
        // Sin espacio o en modo privado: las búsquedas quedan solo en memoria.
    }
};

export const useRecentSearches = (userId: string) => {
    const key = storageKey(userId);
    // La función se ejecuta una sola vez, al montar: no se lee localStorage en cada render.
    const [items, setItems] = useState(() => read(key));

    // La más nueva va primero. Si ya estaba (sin importar mayúsculas), se mueve arriba.
    const add = (term: string) => {
        const clean = term.trim();
        if (!clean) return;
        const next = [clean, ...items.filter((item) => item.toLowerCase() !== clean.toLowerCase())]
            .slice(0, MAX_RECENT);
        setItems(next);
        write(key, next);
    };

    const clear = () => {
        setItems([]);
        write(key, []);
    };

    return { items, add, clear };
};
