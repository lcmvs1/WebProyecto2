import Tickets from "./Tickets";
import { useParams } from "react-router-dom";

const ProjectDetail = () => {

    const { id } = useParams();

    return (
        <div className="page">

            <div className="app">

                <div className="project-header">
                    <h2>Proyecto #{id}</h2>
                    <p>Tablero de tickets</p>
                </div>

                <Tickets />

            </div>

        </div>
    );
};

export default ProjectDetail;