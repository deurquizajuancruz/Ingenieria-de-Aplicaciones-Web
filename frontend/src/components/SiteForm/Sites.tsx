import { apiFetch } from '../../api/apiFetch';
import Button from 'react-bootstrap/Button';
import Table from 'react-bootstrap/Table';
import type { Site } from './Site';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface SiteResponse extends Site {
    _id: string,
    active: boolean,
    createdAt: string,
    updatedAt: string,
    __v: number
}

const convertDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR')
}

const Sites = () => {
    const userId: string = '6ab059bdafbad0ade39c84d1'; // hardcodeado por ahora
    const [sites, setSites] = useState<SiteResponse[]>([]);

    const fetchUserSites = async () => {
        try {
            const data = await apiFetch<SiteResponse[]>(`/sites?userId=${userId}`);
            setSites(data);
        } catch (error) {

        }
    };

    useEffect(() => {
        fetchUserSites()
    }, []);

    return (
        <div>
            <div className='page-header'>
                <div>
                    <h1 className="page-title">Mis sitios</h1>
                    <p className="page-subtitle">Sitios registrados para ejecutar jobs de forma periódica.</p>
                </div>
                <Link to="/form" className="btn btn-primary">
                    <i className="bi bi-plus-lg me-2"></i>Registrar sitio
                </Link>
            </div>

            <div className="surface app-table-wrapper">
            <Table hover responsive className="app-table align-middle">
                <thead>
                    <tr>
                        <th scope="col"> Nombre </th>
                        <th scope="col"> URL</th>
                        <th scope="col"> Profundidad</th>
                        <th scope="col"> Frecuencia </th>
                        <th scope="col"> Activo </th>
                        <th scope="col"> Fecha de Creación </th>
                        <th scope="col"> Jobs </th>
                        <th scope="col"> Acciones </th>
                    </tr>
                </thead>
                <tbody>

                    {sites.length === 0 && (
                        <tr>
                            <td colSpan={8} className="empty-state">
                                <i className="bi bi-globe2"></i>
                                No se encontraron sitios
                            </td>
                        </tr>
                    )}

                    {sites.map((site) => {
                        return (
                            <tr key={site._id}>
                                <th scope="row" className="fw-semibold">{site.name}</th>
                                <td>
                                    <a href={site.url} target="_blank" rel="noopener noreferrer" className="url-cell" title={site.url}>{site.url}</a>
                                </td>
                                <td>{site.depth}</td>
                                <td>Cada {site.frequencyHours} horas</td>
                                <td>
                                    <span className={`status ${site.active ? 'status-success' : 'status-danger'}`}>
                                        {site.active ? 'Activo' : 'Inactivo'}
                                    </span>
                                </td>
                                <td className="text-secondary">{convertDate(site.createdAt)}</td>
                                <td>
                                    <Link to={`/jobs?siteId=${site._id}`} className="btn btn-outline-primary btn-sm text-nowrap">Ver jobs</Link>
                                </td>
                                <td>
                                    <Button variant='light' size='sm' className="text-nowrap">
                                        <i className="bi bi-pencil-square me-2"></i>
                                        Editar
                                    </Button>
                                </td>
                            </tr>
                        )
                    }
                    )}
                </tbody>
            </Table>
            </div>
        </div>
    );
}

export default Sites;