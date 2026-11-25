import Card from 'react-bootstrap/Card';
import { Link } from 'react-router-dom';
import type { ReactElement } from 'react';

interface CardProps {
    title: string;
    text: string;
    icon: ReactElement;
    redirectPath: string;
}

// Toda la card es clickeable gracias a "stretched-link" en el Link.
const CardComponent = ({ title, text, icon, redirectPath }: CardProps) => {
    return (
        <Card className="feature-card h-100">
            <Card.Body className="d-flex flex-column p-4">
                <div className="feature-icon mb-3">{icon}</div>
                <Card.Title as="h5" className="fw-semibold">{title}</Card.Title>
                <Card.Text className="text-secondary flex-grow-1">
                    {text}
                </Card.Text>
                <Link to={redirectPath} className="feature-link stretched-link">
                    Ir <i className="bi bi-arrow-right ms-1"></i>
                </Link>
            </Card.Body>
        </Card>
    );
}

export default CardComponent;
