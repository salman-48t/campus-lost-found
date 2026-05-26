import "./userguide.css";

function UserGuide() {
  return (
    <div className="guide-page">
      <section className="guide-shell">
        <h1>User Guide</h1>
        <div className="guide-grid">
          <article>
            <h2>Report An Item</h2>
            <p>
              Open Report Item, fill item details, add one or more item photos,
              and optionally add a location guide with images.
            </p>
          </article>
          <article>
            <h2>Manage Your Reports</h2>
            <p>
              Registered users can open Dashboard to edit or delete reports
              connected to their account or email.
            </p>
          </article>
          <article>
            <h2>Search And Contact</h2>
            <p>
              Open Search, view item details, and contact the reporter by email
              or chat when both users are registered.
            </p>
          </article>
          <article>
            <h2>Need Help?</h2>
            <p>
              Use AI Quick Help or the Suggestions & Complaints form on the
              home page. Admin will see submitted complaints.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}

export default UserGuide;
