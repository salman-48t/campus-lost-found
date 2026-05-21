import "./dashboard.css";
import { Link, Navigate } from "react-router-dom";

function Dashboard() {

  // CURRENT USER

  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

  // LOGIN PROTECTION

  if (!currentUser) {

    return <Navigate to="/login" />;
  }

  // GET USER ITEMS

  const allItems =
    JSON.parse(localStorage.getItem("lostItems")) || [];

  const userItems = allItems.filter(
    (item) =>
      item.ownerId === currentUser.studentId
  );

  return (

    <div className="dashboard-page">

      {/* HEADER */}

      <div className="dashboard-header">

        <h1>
          Welcome,
          {" "}
          {currentUser.fullName}
        </h1>

        <p>
          Manage your lost item reports
          and account activity
        </p>

      </div>

      {/* USER INFO */}

      <div className="dashboard-card">

        <h2>
          Account Information
        </h2>

        <div className="info-grid">

          <div className="info-box">

            <h3>Student ID</h3>

            <p>
              {currentUser.studentId}
            </p>

          </div>

          <div className="info-box">

            <h3>Email</h3>

            <p>
              {currentUser.email}
            </p>

          </div>

          <div className="info-box">

            <h3>Total Reports</h3>

            <p>
              {userItems.length}
            </p>

          </div>

        </div>

      </div>

      {/* QUICK ACTIONS */}

      <div className="dashboard-card">

        <h2>
          Quick Actions
        </h2>

        <div className="actions-grid">

          <Link
            to="/report"
            className="action-card"
          >

            <h3>
              Report New Item
            </h3>

            <p>
              Submit a new lost item report
            </p>

          </Link>

          <Link
            to="/search"
            className="action-card"
          >

            <h3>
              Search Items
            </h3>

            <p>
              Browse all reported items
            </p>

          </Link>

        </div>

      </div>

      {/* USER REPORTED ITEMS */}

      <div className="dashboard-card">

        <h2>
          Your Reported Items
        </h2>

        {
          userItems.length > 0 ? (

            <div className="reported-items">

              {
                userItems.map((item) => (

                  <div
                    className="reported-card"
                    key={item.id}
                  >

                    {
                      item.image && (

                        <img
                          src={item.image}
                          alt={item.name}
                        />

                      )
                    }

                    <div>

                      <h3>
                        {item.name}
                      </h3>

                      <p>
                        📍 {item.location}
                      </p>

                      <p>
                        📅 {item.date}
                      </p>

                    </div>

                  </div>

                ))
              }

            </div>

          ) : (

            <p className="no-items">
              You have not reported any items yet.
            </p>

          )
        }

      </div>

    </div>
  );
}

export default Dashboard;