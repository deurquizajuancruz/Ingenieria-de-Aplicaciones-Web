import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { Link } from 'react-router-dom';

interface NavbarProps {
    logged: boolean;
}


const NavbarComponent = ({ logged }: NavbarProps) => {
    return (
        <Navbar expand="lg" className="app-navbar" data-bs-theme="dark">
            <Container fluid>
                <Navbar.Brand as={Link} to="/">
                    <span className="brand-mark"><i className="bi bi-search"></i></span>
                    Search Service
                </Navbar.Brand>
                {logged &&
                    <NavDropdown title={<span className="avatar"><i className="bi bi-person-fill"></i></span>} align="end" id='navbar-dropdown'>
                        <NavDropdown.Item href=""> Perfil </NavDropdown.Item>
                        <NavDropdown.Item href=""> Cerrar sesión </NavDropdown.Item>
                    </NavDropdown>
                }
            </Container>
        </Navbar>
    );
}

export default NavbarComponent;
