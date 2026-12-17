import { Link } from 'react-router-dom';

// Se muestra en lugar del buscador cuando el usuario todavía no tiene
// documentos: le explica por qué y lo lleva al paso que le falta.
const NothingToSearch = ({ hasSites }: { hasSites: boolean }) => {
    return (
        <div className="surface empty-state nothing-to-search">
            {hasSites
                ? (
                    <>
                        <i className="bi bi-hourglass-split"></i>
                        <h2 className="nothing-to-search-title">Todavía no hay documentos para buscar</h2>
                        <p>
                            Tus sitios aún no tienen jobs completados. Cuando termine el primero,
                            vas a poder buscar en los documentos que extraiga.
                        </p>
                        <Link to="/jobs" className="btn btn-primary">
                            <i className="bi bi-list-task me-2"></i>Ver jobs
                        </Link>
                    </>
                )
                : (
                    <>
                        <i className="bi bi-globe2"></i>
                        <h2 className="nothing-to-search-title">Todavía no registraste ningún sitio</h2>
                        <p>
                            Para buscar, primero registrá un sitio. Cada job que se ejecute sobre él
                            va a extraer documentos que vas a poder buscar acá.
                        </p>
                        <Link to="/form" className="btn btn-primary">
                            <i className="bi bi-plus-lg me-2"></i>Registrar sitio
                        </Link>
                    </>
                )}
        </div>
    );
}

export default NothingToSearch;
