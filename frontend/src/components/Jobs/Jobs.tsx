import { Navigate, useSearchParams } from 'react-router-dom';
import { apiFetch } from '../../api/apiFetch';
import { useEffect, useState } from 'react';
import type { Job } from './Job';
import Table from 'react-bootstrap/esm/Table';

const convertDate = (date: string) => {
    return new Date(date).toLocaleDateString('es-AR')
}

const Jobs = () => {
    const [searchParams] = useSearchParams();
    const userId = '6ab059bdafbad0ade39c84d1';
    const siteId = searchParams.get('siteId') ?? undefined;
    const [jobs, setJobs] = useState<Job[]>([]);

    if (!userId) {
        return <Navigate to="/" replace />;
    }

    const fetchJobs = async () => {
        const jobFilter: string = siteId ? `&siteId=${siteId}` : '';
        try {
            const data = await apiFetch<Job[]>(`/jobs?userId=${userId}${jobFilter}`);
            setJobs(data);
        } catch (error) {

        }
    }

    useEffect(() => {
        fetchJobs()
    }, []);

    return (
        <div>
            <div className='page-header'>
                <div>
                    <h1 className="page-title">Ejecuciones de los Jobs</h1>
                    <p className="page-subtitle">Historial de ejecuciones de tus sitios.</p>
                </div>
            </div>

            <div className="surface app-table-wrapper">
            <Table hover responsive className="app-table align-middle">
                <thead>
                    <tr>
                        <th scope="col"> Sitio </th>
                        <th scope="col"> Fecha </th>
                        <th scope="col"> Páginas </th>
                        <th scope="col"> Documentos </th>
                        <th scope="col"> Estado </th>
                        <th scope="col"> Duración </th>
                    </tr>
                </thead>
                <tbody>

                    {jobs.length === 0 && (
                        <tr>
                            <td colSpan={6} className="empty-state">
                                <i className="bi bi-list-task"></i>
                                No se encontraron jobs.
                            </td>
                        </tr>
                    )}

                    {jobs.map((job) => {
                        return (
                            <tr key={job._id}>
                                <th scope="row" className="fw-semibold">{job.siteId.name}</th>
                                <td className="text-secondary">
                                    {convertDate(job.createdAt)}
                                </td>
                                <td>{job.numberPages}</td>
                                <td>{job.amountDocuments}</td>
                                <td>
                                    <span className={`status ${job.state === 'in progress' ? 'status-progress' :
                                        job.state === 'completed' ? 'status-success' : 'status-danger'}`}>
                                        {job.state === 'in progress' ? 'En progreso' :
                                            job.state === 'completed' ? 'Completado' : 'Fallido'}
                                    </span>
                                </td>
                                <td>
                                    {Math.floor(Math.random() * 50)}m
                                </td>
                            </tr>
                        )
                    }
                    )}
                </tbody>
            </Table>
            </div>


        </div>
    )
}

export default Jobs;