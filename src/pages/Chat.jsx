import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import {
  getChatMessages,
  sendChatMessage,
} from "../services/api";
import "./chat.css";

function Chat() {
  const { state } = useLocation();
  const item = state?.item;
  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!item || !currentUser) {
      return;
    }

    getChatMessages(item.id, currentUser)
      .then((data) => setMessages(data.messages || []))
      .catch((requestError) => setError(requestError.message));
  }, [currentUser, item]);

  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  if (!item) {
    return <Navigate to="/search" />;
  }

  const sendMessage = async (event) => {
    event.preventDefault();

    try {
      const data = await sendChatMessage(
        item.id,
        currentUser,
        text,
        item.ownerId
      );

      setMessages(data.messages || []);
      setText("");
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="chat-page">
      <section className="chat-shell">
        <header className="chat-header">
          <div>
            <p>Registered User Chat</p>
            <h1>{item.name}</h1>
          </div>
          <span>{item.location}</span>
        </header>

        {error && <div className="chat-error">{error}</div>}

        <div className="chat-messages">
          {messages.length > 0 ? (
            messages.map((message) => (
              <div
                key={message.id}
                className={
                  message.senderId === currentUser.studentId
                    ? "chat-bubble mine"
                    : "chat-bubble"
                }
              >
                <strong>{message.senderName}</strong>
                <p>{message.text}</p>
              </div>
            ))
          ) : (
            <p className="chat-empty">
              Start a conversation about this item.
            </p>
          )}
        </div>

        <form className="chat-form" onSubmit={sendMessage}>
          <input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Write a message..."
            required
          />
          <button type="submit">Send</button>
        </form>
      </section>
    </div>
  );
}

export default Chat;
