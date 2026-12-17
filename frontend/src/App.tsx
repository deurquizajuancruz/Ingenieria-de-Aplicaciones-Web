import HomePage from "./components/HomePage/HomePage.tsx";
import Jobs from "./components/Jobs/Jobs.tsx";
import LoginForm from "./components/LogIn/LoginForm.tsx";
import NavbarComponent from "./components/Navbar/Navbar.tsx";
import ProtectedRoute from "./components/Routes/ProtectedRoute.tsx";
import { Routes, Route } from 'react-router-dom';
import Search from "./components/Search/Search.tsx";
import Sidebar from "./components/Sidebar/Sidebar.tsx";
import SiteForm from "./components/SiteForm/SiteForm.tsx";
import Sites from "./components/SiteForm/Sites.tsx";
import Success from "./components/SiteForm/Success.tsx";
import { useAuth0 } from "@auth0/auth0-react";
import { useEffect } from "react";
import { apiFetch } from "./api/apiFetch.ts";

const App = () => {
  const { isLoading, isAuthenticated, getAccessTokenSilently } = useAuth0();

  // Registra al usuario en el backend apenas inicia sesión (si ya existe, no hace nada).
  useEffect(() => {
    if (!isAuthenticated) return;

    const registerUser = async () => {
      try {
        const token = await getAccessTokenSilently();
        if (!token) return;
        await apiFetch('/users/me', token);
      } catch (error) {
        // No bloquea la app: cualquier otro endpoint también crea el usuario.
        console.error('No se pudo registrar el usuario', error);
      }
    };

    registerUser();
  }, [isAuthenticated, getAccessTokenSilently]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <NavbarComponent logged={isAuthenticated} />
      <Routes>
        <Route path="/login" element={<LoginForm logged={isAuthenticated} />} />

        <Route element={<ProtectedRoute logged={isAuthenticated} isLoading={isLoading} />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/success" element={<Success />} />
          <Route element={<Sidebar />}>
            <Route path="/form" element={<SiteForm />} />
            <Route path="/sites" element={<Sites />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/search" element={<Search />} />
          </Route>
        </Route>
      </Routes>
    </div>
  )
}

export default App
