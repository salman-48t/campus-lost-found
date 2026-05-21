import "./home.css";
import backgroundImage from "../assets/campus.png";
import { useNavigate } from "react-router-dom";

function Home() {

  const navigate = useNavigate();

  return (
    <div
      className="home"
      style={{
        backgroundImage: `url(${backgroundImage})`,
      }}
    >

      <div className="overlay"></div>

      <div className="hero-content">

        <h1>Campus Lost & Found</h1>

        <p>
          Smart Azure Serverless Platform for Managing Lost & Found Items
        </p>

        <div className="buttons">

          <button
            className="primary-btn"
            onClick={() => navigate("/report")}
          >
            Report Lost Item
          </button>

          <button
            className="secondary-btn"
            onClick={() => navigate("/search")}
          >
            Search Items
          </button>

        </div>

      </div>

    </div>
  );
}

export default Home;