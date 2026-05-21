import { useState } from "react";
import "./report.css";

function ReportItem() {

  const [itemName, setItemName] = useState("");
  const [location, setLocation] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);

  // CURRENT LOGGED IN USER

  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

  // IMAGE PREVIEW

  const handleImageChange = (e) => {

    const file = e.target.files[0];

    if (file) {

      const imageURL = URL.createObjectURL(file);

      setImage(imageURL);

    }
  };

  // SUBMIT FORM

  const handleSubmit = (e) => {

    e.preventDefault();

    const newItem = {

      id: Date.now(),

      name: itemName,

      location: location,

      email: email,

      date: date,

      description: description,

      image: image,

      // SAVE OWNER INFORMATION

      ownerId:
        currentUser?.studentId || "guest",

      ownerName:
        currentUser?.fullName || "Guest User",

    };

    // GET EXISTING ITEMS

    const existingItems =
      JSON.parse(localStorage.getItem("lostItems")) || [];

    // ADD NEW ITEM

    existingItems.push(newItem);

    // SAVE TO LOCAL STORAGE

    localStorage.setItem(
      "lostItems",
      JSON.stringify(existingItems)
    );

    alert("Item Reported Successfully!");

    // CLEAR FORM

    setItemName("");
    setLocation("");
    setEmail("");
    setDate("");
    setDescription("");
    setImage(null);
  };

  return (
    <div className="report-page">

      <div className="report-container">

        <h1>Report Lost Item</h1>

        <p>
          Submit details about your lost item
          to help others identify it
        </p>

        <form
          className="report-form"
          onSubmit={handleSubmit}
        >

          {/* ITEM NAME */}

          <input
            type="text"
            placeholder="Item Name"
            value={itemName}
            onChange={(e) =>
              setItemName(e.target.value)
            }
            required
          />

          {/* LOCATION */}

          <input
            type="text"
            placeholder="Location Lost"
            value={location}
            onChange={(e) =>
              setLocation(e.target.value)
            }
            required
          />

          {/* CONTACT EMAIL */}

          <input
            type="email"
            placeholder="Contact Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />

          {/* DATE */}

          <input
            type="date"
            value={date}
            onChange={(e) =>
              setDate(e.target.value)
            }
            required
          />

          {/* DESCRIPTION */}

          <textarea
            placeholder="Item Description"
            rows="5"
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
          ></textarea>

          {/* IMAGE UPLOAD */}

          <label className="upload-box">

            Upload Item Image

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              hidden
            />

          </label>

          {/* IMAGE PREVIEW */}

          {image && (
            <img
              src={image}
              alt="Preview"
              className="preview-image"
            />
          )}

          {/* SUBMIT BUTTON */}

          <button type="submit">
            Submit Report
          </button>

        </form>

      </div>

    </div>
  );
}

export default ReportItem;