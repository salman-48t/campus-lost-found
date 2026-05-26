import { Link, useLocation, useNavigate } from "react-router-dom";
import "./itemdetails.css";

function ItemDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const item = location.state;
  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const itemImages = item?.images?.length
    ? item.images
    : [item?.image].filter(Boolean);

  if (!item) {
    return (
      <div className="details-page">
        <section className="details-shell">
          <h1>Item Not Found</h1>
          <p>The requested item does not exist.</p>
        </section>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="details-page">
        <section className="details-shell details-login">
          <h1>Login Required</h1>
          <p>
            Login to view contact details and start a registered-user chat.
          </p>
          <Link to="/login" className="details-primary">
            Go To Login
          </Link>
        </section>
      </div>
    );
  }

  const canChat =
    currentUser &&
    item.ownerId !== "guest" &&
    currentUser.studentId !== item.ownerId;

  return (
    <div className="details-page">
      <section className="details-shell">
        <div className="details-media">
          {itemImages.length > 0 ? (
            itemImages.map((image) => (
              <img key={image} src={image} alt={item.name} />
            ))
          ) : (
            <div className="details-placeholder">No Image</div>
          )}
        </div>

        <div className="details-info">
          <span className="details-status">
            {item.visible === false ? "Hidden" : "Visible"}
          </span>
          <h1>{item.name}</h1>
          <div className="details-grid">
            <div>
              <strong>Location</strong>
              <p>{item.location}</p>
            </div>
            <div>
              <strong>Date</strong>
              <p>{item.date}</p>
            </div>
            <div>
              <strong>Reported By</strong>
              <p>{item.ownerName || "Guest User"}</p>
            </div>
            <div>
              <strong>Email</strong>
              <p>{item.email}</p>
            </div>
          </div>

          <div className="details-panel">
            <h2>Description</h2>
            <p>{item.description || "No description provided."}</p>
          </div>

          {(item.locationGuide || item.locationImages?.length > 0) && (
            <div className="details-panel">
              <h2>Location Guide</h2>
              <p>{item.locationGuide || "Location images are attached."}</p>
              {item.locationImages?.length > 0 && (
                <div className="details-location-images">
                  {item.locationImages.map((image) => (
                    <img key={image} src={image} alt="Location guide" />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="details-actions">
            <a href={`mailto:${item.email}`} className="details-primary">
              Email Reporter
            </a>
            {canChat && (
              <button
                onClick={() => navigate("/chat", { state: { item } })}
                className="details-secondary"
              >
                Chat With Reporter
              </button>
            )}
          </div>

          {item.ownerId === "guest" && (
            <p className="details-note">
              Chat is disabled because this report was submitted by a guest.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default ItemDetails;
