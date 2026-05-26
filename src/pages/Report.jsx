import { useState } from "react";
import { reportItem } from "../services/api";
import "./report.css";

function readFiles(files, callback) {
  const readers = Array.from(files).map(
    (file) =>
      new Promise((resolve) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
      })
  );

  Promise.all(readers).then(callback);
}

function ReportItem() {
  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

  const [activeTab, setActiveTab] = useState("item");
  const [itemName, setItemName] = useState("");
  const [location, setLocation] = useState("");
  const [email, setEmail] = useState(currentUser?.email || "");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [locationGuide, setLocationGuide] = useState("");
  const [locationImages, setLocationImages] = useState([]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      await reportItem({
        itemName,
        location,
        email: email || currentUser?.email || "",
        date,
        description,
        image: images[0] || "",
        images,
        locationGuide,
        locationImages,
        ownerId: currentUser?.studentId || "guest",
        ownerName: currentUser?.fullName || "Guest User",
        ownerEmail: currentUser?.email || email,
      });

      alert("Item Reported Successfully!");
      setItemName("");
      setLocation("");
      setEmail(currentUser?.email || "");
      setDate("");
      setDescription("");
      setImages([]);
      setLocationGuide("");
      setLocationImages([]);
      setActiveTab("item");
    } catch (error) {
      alert(error.message || "Server connection failed");
    }
  };

  return (
    <div className="report-page">
      <div className="report-container">
        <h1>Report Lost Item</h1>
        <p>Submit item details and optional location guide information.</p>

        <div className="report-tabs">
          <button
            type="button"
            className={activeTab === "item" ? "active" : ""}
            onClick={() => setActiveTab("item")}
          >
            Item Details
          </button>
          <button
            type="button"
            className={activeTab === "location" ? "active" : ""}
            onClick={() => setActiveTab("location")}
          >
            Location Guide
          </button>
        </div>

        <form className="report-form" onSubmit={handleSubmit}>
          {activeTab === "item" ? (
            <>
              <input
                type="text"
                placeholder="Item Name"
                value={itemName}
                onChange={(event) => setItemName(event.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Location Lost"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                required
              />
              <input
                type="email"
                placeholder="Contact Email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
              <textarea
                placeholder="Item Description"
                rows="5"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              <label className="upload-box">
                Upload Item Images
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(event) =>
                    readFiles(event.target.files, setImages)
                  }
                  hidden
                />
              </label>
              {images.length > 0 && (
                <div className="preview-grid">
                  {images.map((image) => (
                    <img
                      key={image}
                      src={image}
                      alt="Item preview"
                      className="preview-image"
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <textarea
                placeholder="Detailed location guide, nearby landmark, floor, room, entrance, or directions"
                rows="7"
                value={locationGuide}
                onChange={(event) => setLocationGuide(event.target.value)}
              />
              <label className="upload-box">
                Upload Location Guide Images
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(event) =>
                    readFiles(event.target.files, setLocationImages)
                  }
                  hidden
                />
              </label>
              {locationImages.length > 0 && (
                <div className="preview-grid">
                  {locationImages.map((image) => (
                    <img
                      key={image}
                      src={image}
                      alt="Location guide preview"
                      className="preview-image"
                    />
                  ))}
                </div>
              )}
            </>
          )}

          <button type="submit">Submit Report</button>
        </form>
      </div>
    </div>
  );
}

export default ReportItem;
