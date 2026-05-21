import { useLocation, Link } from "react-router-dom";
import "./itemdetails.css";

function ItemDetails() {

  const location = useLocation();

  const item = location.state;

  // CHECK LOGIN STATUS

  const isLoggedIn =
    localStorage.getItem("isLoggedIn");

  // CURRENT USER

  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

  // ITEM NOT FOUND

  if (!item) {

    return (

      <div className="details-page">

        <div className="details-card">

          <div className="details-info">

            <h1>Item Not Found</h1>

            <p>
              The requested item does not exist.
            </p>

          </div>

        </div>

      </div>
    );
  }

  // LOGIN REQUIRED

  if (!isLoggedIn) {

    return (

      <div className="details-page">

        <div className="details-card">

          <div className="details-info">

            <h1>Login Required</h1>

            <p>
              You must login to view complete
              item details and contact information.
            </p>

            <Link to="/login">

              <button className="login-btn">
                Go To Login
              </button>

            </Link>

          </div>

        </div>

      </div>
    );
  }

  // FULL DETAILS AFTER LOGIN

  return (

    <div className="details-page">

      <div className="details-card">

        {/* IMAGE */}

        {item.image && (

          <img
            src={item.image}
            alt={item.name}
            className="details-image"
          />

        )}

        {/* ITEM INFORMATION */}

        <div className="details-info">

          <h1>{item.name}</h1>

          <p>
            <strong>Location:</strong>
            {" "}
            {item.location}
          </p>

          <p>
            <strong>Date:</strong>
            {" "}
            {item.date}
          </p>

          <p>
            <strong>Reported By:</strong>
            {" "}
            {item.ownerName}
          </p>

          <p>
            <strong>Reporter Email:</strong>
            {" "}
            {item.email}
          </p>

          <p>
            <strong>Description:</strong>
          </p>

          <div className="description-box">
            {item.description}
          </div>

          {/* CONTACT SECTION */}

          <div className="contact-box">

            <h3>
              Contact Reporter
            </h3>

            <p>
              Use the email below to contact
              the person who reported this item.
            </p>

            <a
              href={`mailto:${item.email}`}
              className="contact-btn"
            >
              Email Reporter
            </a>

          </div>

          {/* OWNER MESSAGE */}

          {
            currentUser?.studentId === item.ownerId && (

              <div className="owner-box">

                <h3>
                  Your Report
                </h3>

                <p>
                  You are the owner of this report.
                  You can delete this item from
                  the Search Items page after recovery.
                </p>

              </div>

            )
          }

        </div>

      </div>

    </div>
  );
}

export default ItemDetails;