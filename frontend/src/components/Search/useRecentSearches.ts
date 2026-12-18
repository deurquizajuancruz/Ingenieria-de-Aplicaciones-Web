import { useState } from 'react';

const MAX_RECENT = 5;

const storageKey = (userId: string) => `recentSearches:${userId}`;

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
        if (items.length === 0) {
            localStorage.removeItem(key);
        } else {
            localStorage.setItem(key, JSON.stringify(items));
        }
    } catch {
        // Sin espacio o en modo privado: las búsquedas quedan solo en memoria.
    }
};

export const useRecentSearches = (userId: string) => {
    const key = storageKey(userId);
    const [items, setItems] = useState(() => read(key));

    const add = (term: string) => {
        const clean = term.trim();
        if (!clean) {
            return;
        }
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
