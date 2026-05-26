import "./dashboard.css";
import { Link, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  deleteItem,
  getItems,
  updateItem,
} from "../services/api";

const emptyEditForm = {
  name: "",
  location: "",
  email: "",
  date: "",
  description: "",
};

function Dashboard() {
  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));
  const currentUserEmail = currentUser?.email;

  const [userItems, setUserItems] =
    useState([]);
  const [editingItemId, setEditingItemId] =
    useState("");
  const [editForm, setEditForm] =
    useState(emptyEditForm);

  useEffect(() => {
    if (!currentUserEmail) {
      return;
    }

    const fetchItems = async () => {
      try {
        const data = await getItems();
        const matchedItems =
          (data.items || []).filter(
            (item) =>
              item.ownerId === currentUser?.studentId ||
              item.email?.toLowerCase() ===
              currentUserEmail.toLowerCase()
          );

        setUserItems(matchedItems);
      } catch (error) {
        console.error("Error loading items:", error);
      }
    };

    fetchItems();
  }, [currentUser?.studentId, currentUserEmail]);

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  const refreshItems = async () => {
    const data = await getItems();
    const matchedItems = (data.items || []).filter(
      (item) =>
        item.ownerId === currentUser.studentId ||
        item.email?.toLowerCase() === currentUser.email.toLowerCase()
    );

    setUserItems(matchedItems);
  };

  const startEdit = (item) => {
    setEditingItemId(item.id);
    setEditForm({
      name: item.name || "",
      location: item.location || "",
      email: item.email || currentUser.email || "",
      date: item.date || "",
      description: item.description || "",
    });
  };

  const cancelEdit = () => {
    setEditingItemId("");
    setEditForm(emptyEditForm);
  };

  const saveEdit = async (event) => {
    event.preventDefault();

    try {
      await updateItem(editingItemId, currentUser, editForm);
      await refreshItems();
      cancelEdit();
      alert("Report updated successfully");
    } catch (error) {
      alert(error.message);
    }
  };

  const removeReport = async (item) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this report?"
    );

    if (!confirmed) {
      return;
    }

    try {
      const data = await deleteItem(
        item.id,
        currentUser.studentId,
        currentUser.email
      );
      const matchedItems = (data.items || []).filter(
        (currentItem) =>
          currentItem.ownerId === currentUser.studentId ||
          currentItem.email?.toLowerCase() === currentUser.email.toLowerCase()
      );

      setUserItems(matchedItems);
      alert("Report deleted successfully");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Welcome {currentUser.fullName}</h1>
        <p>
          Manage your lost item reports
          and account activity
        </p>
      </div>

      <div className="dashboard-card">
        <h2>Account Information</h2>
        <div className="info-grid">
          <div className="info-box">
            <h3>Student ID</h3>
            <p>{currentUser.studentId}</p>
          </div>
          <div className="info-box">
            <h3>Email</h3>
            <p>{currentUser.email}</p>
          </div>
          <div className="info-box">
            <h3>Total Reports</h3>
            <p>{userItems.length}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <Link
            to="/report"
            className="action-card"
          >
            <h3>Report New Item</h3>
            <p>Submit a new lost item report</p>
          </Link>

          <Link
            to="/search"
            className="action-card"
          >
            <h3>Search Items</h3>
            <p>Browse all reported items</p>
          </Link>
        </div>
      </div>

      <div className="dashboard-card">
        <h2>Your Reported Items</h2>

        {userItems.length > 0 ? (
          <div className="reported-items">
            {userItems.map((item) => (
              <div
                className="reported-card"
                key={item.id}
              >
                {editingItemId === item.id ? (
                  <form
                    className="reported-edit-form"
                    onSubmit={saveEdit}
                  >
                    <input
                      value={editForm.name}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          name: event.target.value,
                        })
                      }
                      required
                    />
                    <input
                      value={editForm.location}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          location: event.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          email: event.target.value,
                        })
                      }
                      required
                    />
                    <input
                      type="date"
                      value={editForm.date}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          date: event.target.value,
                        })
                      }
                    />
                    <textarea
                      rows="4"
                      value={editForm.description}
                      onChange={(event) =>
                        setEditForm({
                          ...editForm,
                          description: event.target.value,
                        })
                      }
                    />
                    <div className="reported-actions">
                      <button type="submit">
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <div>
                    <h3>{item.name}</h3>
                    <p>Location: {item.location}</p>
                    <p>Date: {item.date}</p>
                    <p>{item.description}</p>
                    <div className="reported-actions">
                      <button onClick={() => startEdit(item)}>
                        Edit
                      </button>
                      <button
                        className="danger"
                        onClick={() => removeReport(item)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-items">
            You have not reported any items yet.
          </p>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
