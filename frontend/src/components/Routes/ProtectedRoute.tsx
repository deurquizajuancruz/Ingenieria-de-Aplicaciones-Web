import { Navigate, Outlet } from "react-router-dom";
import Spinner from "react-bootstrap/Spinner";

const ProtectedRoute = ({ logged, isLoading }: { logged: boolean, isLoading: boolean }) => {

    if (isLoading) {
        return <Spinner animation="border" />
    }

    if (!logged) {
        return <Navigate to="/login" replace />
    }

    return <Outlet />

}

export default ProtectedRoute;