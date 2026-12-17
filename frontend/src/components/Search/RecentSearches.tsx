interface RecentSearchesProps {
    items: string[];
    onSelect: (query: string) => void;
    onClear: () => void;
}

const RecentSearches = ({ items, onSelect, onClear }: RecentSearchesProps) => {
    return (
        <aside className="surface p-3">
            <div className="d-flex justify-content-between align-items-baseline mb-2">
                <h2 className="form-section-title mb-0">Búsquedas recientes</h2>
                {items.length > 0 &&
                    <button type="button" className="recent-searches-clear" onClick={onClear}>Borrar</button>}
            </div>
            {items.length === 0
                ? <p className="text-secondary small mb-0">Todavía no buscaste nada.</p>
                : (
                    <ul className="recent-searches">
                        {items.map((term) => (
                            <li key={term}>
                                <button type="button" className="recent-search-link" onClick={() => onSelect(term)} title={term}>
                                    <i className="bi bi-clock-history me-2"></i>{term}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
        </aside>
    );
}

export default RecentSearches;
