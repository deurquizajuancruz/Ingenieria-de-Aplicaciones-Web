import Spinner from "react-bootstrap/Spinner";

const SpinnerComponent = () => {
    return <div className="flex-grow-1 d-flex align-items-center justify-content-center">
        <Spinner animation="border" role="status">
            <span className="visually-hidden">Cargando...</span>
        </Spinner>
    </div>
}

export default SpinnerComponent;