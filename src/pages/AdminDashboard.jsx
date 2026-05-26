import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  createAdminRecord,
  deleteAdminRecord,
  getAdminData,
  getFeedback,
  updateAdminRecord,
} from "../services/api";
import "./admin.css";

const emptyUserForm = {
  fullName: "",
  studentId: "",
  email: "",
  password: "",
  role: "user",
};

const emptyItemForm = {
  name: "",
  location: "",
  email: "",
  date: "",
  description: "",
  visible: true,
};

function AdminDashboard() {
  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));
  const adminEmail = currentUser?.email || "";
  const adminStudentId = currentUser?.studentId || "";
  const isAdmin = currentUser?.isAdmin || false;
  const [activeTab, setActiveTab] = useState("items");
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [feedbackItems, setFeedbackItems] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [itemForm, setItemForm] = useState(emptyItemForm);
  const [editingUserId, setEditingUserId] = useState("");
  const [editingItemId, setEditingItemId] = useState("");

  const stats = useMemo(() => ({
    users: users.length,
    items: items.length,
    hiddenItems: items.filter((item) => item.visible === false).length,
    admins: users.filter((user) => user.isAdmin || user.role === "admin").length,
    feedback: feedbackItems.length,
  }), [feedbackItems.length, items, users]);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const data = await getAdminData(currentUser);

      setUsers(data.users || []);
      setItems(data.items || []);
      const feedbackData = await getFeedback(currentUser).catch(() => ({
        feedback: [],
      }));
      setFeedbackItems(feedbackData.feedback || []);
      setMessage("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    let isCurrent = true;

    const fetchAdminData = async () => {
      try {
        const data = await getAdminData({
          email: adminEmail,
          studentId: adminStudentId,
        });

        if (!isCurrent) {
          return;
        }

        setUsers(data.users || []);
        setItems(data.items || []);
        const feedbackData = await getFeedback({
          email: adminEmail,
          studentId: adminStudentId,
        }).catch(() => ({ feedback: [] }));
        setFeedbackItems(feedbackData.feedback || []);
        setMessage("");
      } catch (error) {
        if (isCurrent) {
          setMessage(error.message);
        }
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    };

    fetchAdminData();

    return () => {
      isCurrent = false;
    };
  }, [adminEmail, adminStudentId, isAdmin]);

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  if (!currentUser.isAdmin) {
    return <Navigate to="/dashboard" />;
  }

  const saveUser = async (event) => {
    event.preventDefault();

    try {
      const data = editingUserId
        ? await updateAdminRecord(currentUser, "user", editingUserId, userForm)
        : await createAdminRecord(currentUser, "user", userForm);

      setUsers(data.users || []);
      setItems(data.items || []);
      setUserForm(emptyUserForm);
      setEditingUserId("");
      setMessage("User saved");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const saveItem = async (event) => {
    event.preventDefault();

    try {
      const data = editingItemId
        ? await updateAdminRecord(currentUser, "item", editingItemId, itemForm)
        : await createAdminRecord(currentUser, "item", itemForm);

      setUsers(data.users || []);
      setItems(data.items || []);
      setItemForm(emptyItemForm);
      setEditingItemId("");
      setMessage("Item saved");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const editUser = (user) => {
    setEditingUserId(user.id);
    setUserForm({
      fullName: user.fullName || "",
      studentId: user.studentId || "",
      email: user.email || "",
      password: "",
      role: user.role || "user",
    });
    setActiveTab("users");
  };

  const editItem = (item) => {
    setEditingItemId(item.id);
    setItemForm({
      name: item.name || "",
      location: item.location || "",
      email: item.email || "",
      date: item.date || "",
      description: item.description || "",
      visible: item.visible !== false,
    });
    setActiveTab("items");
  };

  const removeRecord = async (type, id) => {
    const confirmed = window.confirm(`Delete this ${type}?`);

    if (!confirmed) {
      return;
    }

    try {
      const data = await deleteAdminRecord(currentUser, type, id);

      setUsers(data.users || []);
      setItems(data.items || []);
      setMessage(`${type} deleted`);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const toggleItemVisibility = async (item) => {
    try {
      const data = await updateAdminRecord(
        currentUser,
        "item",
        item.id,
        { visible: item.visible === false }
      );

      setUsers(data.users || []);
      setItems(data.items || []);
      setMessage("Item visibility updated");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div>
          <p>Administrator Control Panel</p>
          <h1>Manage Campus Lost & Found</h1>
        </div>
        <button onClick={loadAdminData}>
          Refresh
        </button>
      </header>

      {message && (
        <div className="admin-message">
          {message}
        </div>
      )}

      <section className="admin-stats">
        <div>
          <span>{stats.users}</span>
          <p>Users</p>
        </div>
        <div>
          <span>{stats.admins}</span>
          <p>Admins</p>
        </div>
        <div>
          <span>{stats.items}</span>
          <p>Items</p>
        </div>
        <div>
          <span>{stats.hiddenItems}</span>
          <p>Hidden Items</p>
        </div>
        <div>
          <span>{stats.feedback}</span>
          <p>Complaints</p>
        </div>
      </section>

      <div className="admin-tabs">
        <button
          className={activeTab === "items" ? "active" : ""}
          onClick={() => setActiveTab("items")}
        >
          Items
        </button>
        <button
          className={activeTab === "users" ? "active" : ""}
          onClick={() => setActiveTab("users")}
        >
          Users
        </button>
        <button
          className={activeTab === "feedback" ? "active" : ""}
          onClick={() => setActiveTab("feedback")}
        >
          Complaints
        </button>
      </div>

      {loading ? (
        <p className="admin-empty">Loading admin data...</p>
      ) : activeTab === "items" ? (
        <section className="admin-section">
          <form className="admin-form" onSubmit={saveItem}>
            <h2>{editingItemId ? "Edit Item" : "Add Item"}</h2>
            <input
              placeholder="Item name"
              value={itemForm.name}
              onChange={(event) =>
                setItemForm({ ...itemForm, name: event.target.value })
              }
              required
            />
            <input
              placeholder="Location"
              value={itemForm.location}
              onChange={(event) =>
                setItemForm({ ...itemForm, location: event.target.value })
              }
            />
            <input
              type="email"
              placeholder="Contact email"
              value={itemForm.email}
              onChange={(event) =>
                setItemForm({ ...itemForm, email: event.target.value })
              }
            />
            <input
              type="date"
              value={itemForm.date}
              onChange={(event) =>
                setItemForm({ ...itemForm, date: event.target.value })
              }
            />
            <textarea
              rows="4"
              placeholder="Description"
              value={itemForm.description}
              onChange={(event) =>
                setItemForm({ ...itemForm, description: event.target.value })
              }
            />
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={itemForm.visible}
                onChange={(event) =>
                  setItemForm({ ...itemForm, visible: event.target.checked })
                }
              />
              Visible in search
            </label>
            <div className="admin-form-actions">
              <button type="submit">
                {editingItemId ? "Update Item" : "Add Item"}
              </button>
              {editingItemId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingItemId("");
                    setItemForm(emptyItemForm);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Contact</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      <small>{item.location}</small>
                    </td>
                    <td>{item.email || "No email"}</td>
                    <td>{item.ownerName || item.ownerId || "Guest"}</td>
                    <td>
                      <span className={item.visible === false ? "hidden" : "visible"}>
                        {item.visible === false ? "Hidden" : "Visible"}
                      </span>
                    </td>
                    <td className="admin-actions">
                      <button onClick={() => editItem(item)}>Edit</button>
                      <button onClick={() => toggleItemVisibility(item)}>
                        {item.visible === false ? "Show" : "Hide"}
                      </button>
                      <button onClick={() => removeRecord("item", item.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : activeTab === "feedback" ? (
        <section className="admin-section single">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>From</th>
                  <th>Message</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {feedbackItems.map((entry) => (
                  <tr key={entry.id}>
                    <td>{entry.type}</td>
                    <td>
                      <strong>{entry.name || "Anonymous"}</strong>
                      <small>{entry.email || "No email"}</small>
                    </td>
                    <td>{entry.message}</td>
                    <td>{entry.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="admin-section">
          <form className="admin-form" onSubmit={saveUser}>
            <h2>{editingUserId ? "Edit User" : "Create User"}</h2>
            <input
              placeholder="Full name"
              value={userForm.fullName}
              onChange={(event) =>
                setUserForm({ ...userForm, fullName: event.target.value })
              }
              required
            />
            <input
              placeholder="Student ID"
              value={userForm.studentId}
              onChange={(event) =>
                setUserForm({ ...userForm, studentId: event.target.value })
              }
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={userForm.email}
              onChange={(event) =>
                setUserForm({ ...userForm, email: event.target.value })
              }
              required
            />
            <input
              type="password"
              placeholder={editingUserId ? "New password optional" : "Password"}
              value={userForm.password}
              onChange={(event) =>
                setUserForm({ ...userForm, password: event.target.value })
              }
              required={!editingUserId}
            />
            <select
              value={userForm.role}
              onChange={(event) =>
                setUserForm({ ...userForm, role: event.target.value })
              }
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <div className="admin-form-actions">
              <button type="submit">
                {editingUserId ? "Update User" : "Create User"}
              </button>
              {editingUserId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingUserId("");
                    setUserForm(emptyUserForm);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Student ID</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.fullName}</td>
                    <td>{user.studentId}</td>
                    <td>{user.email}</td>
                    <td>{user.isAdmin ? "Admin" : "User"}</td>
                    <td className="admin-actions">
                      <button onClick={() => editUser(user)}>Edit</button>
                      <button onClick={() => removeRecord("user", user.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default AdminDashboard;
