import Col from 'react-bootstrap/Col';
import Form from 'react-bootstrap/Form';
import Row from 'react-bootstrap/Row';
import type { Job } from '../Jobs/Job';

interface SearchFiltersProps {
    completedJobs: Job[];
    siteId: string;
    jobId: string;
    onSiteChange: (siteId: string) => void;
    onJobChange: (jobId: string) => void;
}

const jobLabel = (job: Job) =>
    new Date(job.createdAt).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });

// Las opciones salen de los jobs completados: así nunca se ofrece un sitio
// o un job que no tenga documentos para buscar.
const SearchFilters = ({ completedJobs, siteId, jobId, onSiteChange, onJobChange }: SearchFiltersProps) => {
    // Cada job trae su sitio (populate en el backend): se sacan los sitios sin repetir.
    const sites = [...new Map(completedJobs.map((job) => [job.siteId._id, job.siteId])).values()]
        .sort((a, b) => a.name.localeCompare(b.name));

    // Jobs del sitio elegido, los más nuevos primero.
    const siteJobs = completedJobs
        .filter((job) => job.siteId._id === siteId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return (
        <Row className="g-2">
            <Col sm={6}>
                <Form.Select aria-label="Sitio" value={siteId} onChange={(e) => onSiteChange(e.target.value)}>
                    <option value="">Todos los sitios</option>
                    {sites.map((site) => (
                        <option key={site._id} value={site._id}>{site.name}</option>
                    ))}
                </Form.Select>
            </Col>
            <Col sm={6}>
                <Form.Select
                    aria-label="Job"
                    value={jobId}
                    onChange={(e) => onJobChange(e.target.value)}
                    disabled={!siteId}
                    title={!siteId ? 'Elegí un sitio para ver sus jobs' : undefined}
                >
                    <option value="">{siteId ? 'Último job' : 'Último job de cada sitio'}</option>
                    {siteJobs.map((job) => (
                        <option key={job._id} value={job._id}>{jobLabel(job)}</option>
                    ))}
                </Form.Select>
            </Col>
        </Row>
    );
}

export default SearchFilters;
