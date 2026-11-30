import { useAuth0 } from '@auth0/auth0-react';
import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import { Link } from 'react-router-dom';

interface NavbarProps {
    logged: boolean;
}


const NavbarComponent = ({ logged }: NavbarProps) => {
    const { logout, user } = useAuth0();

    return (
        <Navbar expand="lg" className="app-navbar" data-bs-theme="dark">
            <Container fluid>
                <Navbar.Brand as={Link} to="/">
                    <span className="brand-mark"><i className="bi bi-search"></i></span>
                    Search Service
                </Navbar.Brand>
                {logged &&
                    <NavDropdown title={
                        <span className="d-inline-flex align-items-center gap-2">
                            {user?.given_name}
                            <span className="avatar">
                                {user?.picture
                                    ? <img src={user.picture} alt="Foto de perfil" referrerPolicy="no-referrer" />
                                    : <i className="bi bi-person-fill"></i>}
                            </span>
                        </span>
                    } align="end" id='navbar-dropdown'>
                        <NavDropdown.Item href=""> Perfil </NavDropdown.Item>
                        <NavDropdown.Item as="button" onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}> Cerrar sesión </NavDropdown.Item>
                    </NavDropdown>
                }
            </Container>
        </Navbar>
    );
}

export default NavbarComponent;
