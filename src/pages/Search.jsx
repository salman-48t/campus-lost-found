import { useEffect, useState } from "react";
import "./search.css";
import { useNavigate } from "react-router-dom";
import { deleteItem, getItems } from "../services/api";

function SearchItems() {

  const navigate = useNavigate();

  const [search, setSearch] = useState("");

  const [items, setItems] = useState([]);

  // CURRENT LOGGED IN USER

  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

  // LOAD ITEMS FROM BACKEND

  useEffect(() => {

    const fetchItems = async () => {
      try {
        const data = await getItems();

        setItems(data.items || []);
      } catch (error) {
        console.error("Error loading items:", error);
      }
    };

    fetchItems();
  }, []);

  // DELETE ITEM FUNCTION

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmDelete) return;

    try {
      const data = await deleteItem(
        id,
        currentUser.studentId,
        currentUser.email
      );

      setItems(data.items || []);

      alert("Item Deleted Successfully");
    } catch (error) {
      alert(error.message);
    }
  };

  // FILTER ITEMS

  const filteredItems = items.filter((item) =>
    String(item.name || "").toLowerCase().includes(search.toLowerCase())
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
