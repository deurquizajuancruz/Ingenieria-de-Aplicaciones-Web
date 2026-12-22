import CardComponent from "./CardComponent";
import { useAuth0 } from "@auth0/auth0-react";
import Col from 'react-bootstrap/Col';
import Container from 'react-bootstrap/Container';
import Row from 'react-bootstrap/Row';


const HomePage = () => {
    const { user } = useAuth0();

    return (
        <div className="home-page flex-grow-1 d-flex align-items-center">
            <Container className="py-5">
                <div className="text-center mb-5 mx-auto" style={{ maxWidth: 640 }}>
                    <span className="home-eyebrow">Search Service</span>
                    <h2 className="text-secondary mb-3">
                        Bienvenido, {user?.given_name}
                    </h2>
                    <h1 className="home-title mb-3">
                        Recolectá y buscá información <span>de la web</span>
                    </h1>
                    <p className="text-secondary fs-5 mb-0">
                        Registrá sitios, programá jobs de extracción y consultá los documentos obtenidos.
                    </p>
                </div>

                <Row className="g-4 justify-content-center">
                    <Col xs={12} sm={6} lg={4}>
                        <CardComponent
                            title="Registrar un sitio"
                            text="Registrá un sitio para que se ejecuten jobs con una frecuencia determinada"
                            icon={<i className="bi bi-plus-circle"></i>}
                            redirectPath="/form" />
                    </Col>
                    <Col xs={12} sm={6} lg={4}>
                        <CardComponent
                            title="Mis Sitios"
                            text="Consultá los sitios que registraste para ejecutar jobs"
                            icon={<i className="bi bi-globe2"></i>}
                            redirectPath="/sites" />
                    </Col>
                    <Col xs={12} sm={6} lg={4}>
                        <CardComponent
                            title="Mis Jobs"
                            text="Consultá tus jobs y sus documentos"
                            icon={<i className="bi bi-list-task"></i>}
                            redirectPath="/jobs" />
                    </Col>
                    <Col xs={12} sm={6} lg={4}>
                        <CardComponent
                            title="Búsqueda"
                            text="Buscá información recopilada por tus Jobs"
                            icon={<i className="bi bi-search"></i>}
                            redirectPath="/search" />
                    </Col>
                    <Col xs={12} sm={6} lg={4}>
                        <CardComponent
                            title="API Key"
                            text="Obtené tu API Key para poder realizar búsquedas externamente"
                            icon={<i className="bi bi-key"></i>}
                            redirectPath="/api-key" />
                    </Col>
                </Row>
            </Container>
        </div>
    )
}

export default HomePage;
