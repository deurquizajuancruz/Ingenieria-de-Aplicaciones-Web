import { Navigate, Outlet } from "react-router-dom";
import SpinnerComponent from "../Spinner/Spinner";

const ProtectedRoute = ({ logged, isLoading }: { logged: boolean, isLoading: boolean }) => {

    if (isLoading) {
        return <SpinnerComponent />
    }

    if (!logged) {
        return <Navigate to="/login" replace />
    }

    return <Outlet />

}

export default ProtectedRoute;