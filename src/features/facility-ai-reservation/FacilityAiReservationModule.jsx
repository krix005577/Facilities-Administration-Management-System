import { useState, useRef, useEffect } from "react";
import "./facility-ai-reservation.css";

export default function FacilityAiReservationModule() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const suggestedQuestions = [
    "Which facilities are available tomorrow afternoon?",
    "How do I reserve the Main Auditorium?",
    "How many days before the request deadline?",
    "Who will approve the reservation?"
  ];

  const handleQuestionClick = (question) => {
    setInputValue(question);
  };

  const handleSendMessage = () => {
    if (inputValue.trim()) {
      const userMessage = {
        id: Date.now(),
        text: inputValue,
        sender: "user",
      };
      setMessages([...messages, userMessage]);
      setInputValue("");

      // Simulate AI response (placeholder - backend will handle actual AI responses)
      setTimeout(() => {
        const aiMessage = {
          id: Date.now() + 1,
          text: "Demo only — no data is saved.",
          sender: "ai",
        };
        setMessages((prev) => [...prev, aiMessage]);
      }, 500);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="facility-ai-reservation">
      {/* Top Header Bar with Badge and Controls */}
      <div className="facility-ai-top-bar">
        <div className="top-bar-content">
          <span className="breadcrumb-text">Facility Reservation & Availability Assistant</span>
        </div>
      </div>

      {/* Title and Subtitle */}
      <div className="facility-ai-title-section">
        <h1 className="facility-ai-main-title">Ask about facility reservation</h1>
        <p className="facility-ai-description">Availability, policies, lead time, and approval flow.</p>
      </div>

      {/* Messages Container */}
      <div className="messages-container">
        {/* Chat Messages */}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.sender === "user" ? "user-message" : "ai-message"}`}
          >
            <div className="message-content">{message.text}</div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions (shown when no messages) */}
      {messages.length === 0 && (
        <div className="suggested-questions-container">
          {suggestedQuestions.map((question, index) => (
            <button
              key={index}
              className="suggested-question-box"
              onClick={() => handleQuestionClick(question)}
            >
              {question}
            </button>
          ))}
        </div>
      )}

      {/* Message Input Area */}
      <div className="message-input-area">
        <div className="input-wrapper">
          <input
            type="text"
            className="message-input"
            placeholder="Type your question about facility reservation..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button
            className="send-button"
            onClick={handleSendMessage}
            disabled={!inputValue.trim()}
            aria-label="Send message"
          >
            <span className="send-icon">→</span>
          </button>
        </div>
        <p className="input-helper-text">Demo only — no data is saved.</p>
      </div>
    </div>
  );
}
