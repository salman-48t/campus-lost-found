import { useEffect, useState } from "react";
import "./home.css";
import backgroundImage from "../assets/campus.png";
import { useNavigate } from "react-router-dom";
import {
  getItems,
  submitFeedback,
} from "../services/api";

const dummyItems = [
  { id: "demo-1", name: "Black Backpack", location: "Library 2F" },
  { id: "demo-2", name: "Student ID Card", location: "W10 Lobby" },
  { id: "demo-3", name: "Blue Umbrella", location: "Cafeteria" },
];

function quickAnswer(question) {
  const text = question.toLowerCase();

  if (text.includes("report")) {
    return "Open Report Item, add details, upload images, and submit. Registered users can later edit and delete their reports.";
  }

  if (text.includes("chat")) {
    return "Chat is available from item details when both reporter and searcher are registered users.";
  }

  if (text.includes("admin")) {
    return "Admins can use the Admin Access link on the login page and manage users, items, and complaints.";
  }

  return "Try Search Items, open an item, then use email or chat if available. You can also open the User Guide from this home page.";
}

function Home() {
  const navigate = useNavigate();
  const [items, setItems] = useState(dummyItems);
  const [feedback, setFeedback] = useState({
    type: "Suggestion",
    name: "",
    email: "",
    message: "",
  });
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("Ask me how to report, search, chat, or contact admin.");

  useEffect(() => {
    getItems()
      .then((data) => {
        if (data.items?.length) {
          setItems(data.items.slice(0, 6));
        }
      })
      .catch(() => setItems(dummyItems));
  }, []);

  const sendFeedback = async (event) => {
    event.preventDefault();

    try {
      await submitFeedback(feedback);
      alert("Thank you. Your message was sent to admin.");
      setFeedback({
        type: "Suggestion",
        name: "",
        email: "",
        message: "",
      });
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <main>
      <section
        className="home"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      >
        <div className="overlay"></div>
        <div className="hero-content">
          <h1>Campus Lost & Found</h1>
          <p>Smart Azure Serverless Platform for Managing Lost & Found Items</p>
          <div className="buttons">
            <button className="primary-btn" onClick={() => navigate("/report")}>
              Report Lost Item
            </button>
            <button className="secondary-btn" onClick={() => navigate("/search")}>
              Search Items
            </button>
            <button className="secondary-btn" onClick={() => navigate("/guide")}>
              User Guide
            </button>
          </div>
        </div>
      </section>

      <section className="home-section">
        <h2>Recently Reported</h2>
        <div className="item-slider">
          {items.map((item) => (
            <article key={item.id} className="slider-item">
              {item.image && <img src={item.image} alt={item.name} />}
              <h3>{item.name}</h3>
              <p>{item.location}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-tools">
        <form className="feedback-box" onSubmit={sendFeedback}>
          <h2>Suggestions & Complaints</h2>
          <select
            value={feedback.type}
            onChange={(event) =>
              setFeedback({ ...feedback, type: event.target.value })
            }
          >
            <option>Suggestion</option>
            <option>Complaint</option>
            <option>Help Request</option>
          </select>
          <input
            placeholder="Your name"
            value={feedback.name}
            onChange={(event) =>
              setFeedback({ ...feedback, name: event.target.value })
            }
          />
          <input
            type="email"
            placeholder="Your email"
            value={feedback.email}
            onChange={(event) =>
              setFeedback({ ...feedback, email: event.target.value })
            }
          />
          <textarea
            placeholder="Write your message"
            value={feedback.message}
            onChange={(event) =>
              setFeedback({ ...feedback, message: event.target.value })
            }
            required
          />
          <button type="submit">Send To Admin</button>
        </form>

        <div className="help-bot">
          <h2>AI Quick Help</h2>
          <p>{answer}</p>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setAnswer(quickAnswer(question));
            }}
          >
            <input
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Ask a quick question"
              required
            />
            <button type="submit">Ask</button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Home;
