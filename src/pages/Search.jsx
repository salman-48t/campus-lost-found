import { useEffect, useState } from "react";
import "./search.css";
import { useNavigate } from "react-router-dom";

function SearchItems() {

  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const [items, setItems] = useState([]);

  // CURRENT LOGGED IN USER

  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

  // LOAD ITEMS FROM LOCAL STORAGE

  useEffect(() => {

    const savedItems =
      JSON.parse(localStorage.getItem("lostItems")) || [];

    setItems(savedItems);

  }, []);

  // DELETE ITEM FUNCTION

  const handleDelete = (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmDelete) return;

    const updatedItems = items.filter(
      (item) => item.id !== id
    );

    setItems(updatedItems);

    localStorage.setItem(
      "lostItems",
      JSON.stringify(updatedItems)
    );

    alert("Item Deleted Successfully");
  };

  // FILTER ITEMS

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="search-page">

      <div className="search-header">

        <h1>Search Lost Items</h1>

        <p>
          Quickly find lost belongings across the campus
        </p>

        <input
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      <div className="items-container">

        {filteredItems.length > 0 ? (

          filteredItems.map((item) => (

            <div className="item-card" key={item.id}>

              {/* IMAGE */}

              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                />
              )}

              {/* ITEM INFO */}

              <div className="item-info">

                <h2>{item.name}</h2>

                <p>📍 {item.location}</p>

                <p>📅 {item.date}</p>

                <p>{item.description}</p>

                {/* VIEW DETAILS BUTTON */}

                <button
                  onClick={() =>
                    navigate("/details", {
                      state: item,
                    })
                  }
                >
                  View Details
                </button>

                {/* DELETE BUTTON ONLY FOR OWNER */}

                {
                  currentUser &&
                  currentUser.studentId === item.ownerId && (

                    <button
                      className="delete-btn"
                      onClick={() =>
                        handleDelete(item.id)
                      }
                    >
                      Delete Item
                    </button>

                  )
                }

              </div>

            </div>

          ))

        ) : (

          <h2 className="no-items">
            No Items Found
          </h2>

        )}

      </div>

    </div>
  );
}

export default SearchItems;