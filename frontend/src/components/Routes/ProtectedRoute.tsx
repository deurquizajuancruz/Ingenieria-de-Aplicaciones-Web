import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ logged }: { logged: boolean }) => {

    if (!logged) {
        return <Navigate to="/login" replace />
    }

    return <Outlet />

}

export default ProtectedRoute;