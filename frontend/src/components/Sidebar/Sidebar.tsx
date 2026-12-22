import { NavLink, Outlet } from 'react-router-dom';
import './Sidebar.css';

const links = [
    { to: '/form', label: 'Registrar sitio', icon: 'bi-plus-circle' },
    { to: '/sites', label: 'Mis sitios', icon: 'bi-globe2' },
    { to: '/jobs', label: 'Jobs', icon: 'bi-list-task' },
    { to: '/search', label: 'Búsqueda', icon: 'bi-search' },
    { to: '/api-key', label: 'API Key', icon: 'bi-key' },
];

const Sidebar = () => {
    return (
        <div className="d-flex flex-grow-1">
            <aside className="sidebar d-flex flex-column flex-shrink-0">
                <span className="sidebar-section">Menú</span>
                {links.map(({ to, label, icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        title={label}
                        className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}
                    >
                        <i className={`bi ${icon}`}></i>
                        <span className="sidebar-label">{label}</span>
                    </NavLink>
                ))}
            </aside>
            <main className="app-main flex-grow-1">
                <Outlet />
            </main>
        </div>
    );
};

export default Sidebar;
