import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com";

export default function ChatPage() {
  const navigate = useNavigate();

  const [messages, setMessages] = useState([
    { text: "Hello! I am your TechMart AI assistant. How can I help you?", sender: "bot" },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesRef = useRef([]);
  const inputRef = useRef(null);
  const typingRef = useRef(false);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    typingRef.current = typing;
  }, [typing]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, typing]);

  const addMessage = (text, sender, extra = {}) => {
    setMessages((prev) => [...prev, { text, sender, ...extra }]);
  };

  const sendMessage = async () => {
    const message = input.trim();

    if (!message || typingRef.current) return;

    const history = messagesRef.current.slice(-6);

    addMessage(message, "user");
    setInput("");
    setTyping(true);
    typingRef.current = true;

    try {
      const token = sessionStorage.getItem("token");

      const response = await fetch(`${API}/api/ai/assistant`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message, history }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to get a response.");
      }

      addMessage(data.message || data.reply || "No response", "bot");

      if (data.data?.type === "products" && data.data.items?.length > 0) {
        data.data.items.forEach((product) => {
          addMessage(
            `${product.name || "Product"} - ₦${Number(product.price || 0).toLocaleString()}`,
            "product",
            { product }
          );
        });
      }

      if (data.data?.type === "balance") {
        addMessage(
          `Wallet Balance: ₦${Number(data.data.balance || 0).toLocaleString()}`,
          "balance"
        );
      }
    } catch (error) {
      addMessage(
        error.message || "Sorry, connection error. Please try again.",
        "bot"
      );
    } finally {
      setTyping(false);
      typingRef.current = false;
      inputRef.current?.focus();
    }
  };

  return (
    <>
      <style>{`
        .techmart-chat-page {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
          min-height: 0;
          overflow: hidden;
          background: var(--bg-primary);
          color: var(--text-primary);
          box-sizing: border-box;
        }

        .techmart-chat-messages {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
          -webkit-overflow-scrolling: touch;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .techmart-chat-bubble {
          max-width: min(85%, 650px);
          padding: 11px 15px;
          border-radius: 16px 16px 16px 4px;
          font-size: 15px;
          line-height: 1.55;
          overflow-wrap: anywhere;
          white-space: pre-wrap;
          box-sizing: border-box;
        }

        .techmart-chat-user {
          align-self: flex-end;
          background: var(--cta-primary);
          color: var(--cta-text);
          border-radius: 16px 16px 4px 16px;
        }

        .techmart-chat-bot {
          align-self: flex-start;
          background: var(--bg-card);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
        }

        .techmart-chat-product {
          align-self: flex-start;
          background: var(--bg-card);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
          border-left: 3px solid var(--brand-yellow);
        }

        .techmart-chat-balance {
          align-self: flex-start;
          background: var(--bg-card);
          color: var(--text-primary);
          border: 1px solid var(--border-color);
          font-weight: 700;
        }

        .techmart-chat-typing {
          align-self: flex-start;
          display: flex;
          gap: 6px;
          align-items: center;
          padding: 13px 16px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 16px 16px 16px 4px;
        }

        .techmart-chat-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--brand-yellow);
          animation: techmart-chat-bounce 1s infinite ease-in-out;
        }

        .techmart-chat-dot:nth-child(2) { animation-delay: .15s; }
        .techmart-chat-dot:nth-child(3) { animation-delay: .3s; }

        @keyframes techmart-chat-bounce {
          0%, 60%, 100% { transform: translateY(0); opacity: .5; }
          30% { transform: translateY(-5px); opacity: 1; }
        }

        .techmart-chat-composer {
          display: flex;
          gap: 9px;
          padding: 12px 16px;
          padding-bottom: max(12px, env(safe-area-inset-bottom));
          border-top: 1px solid var(--border-color);
          background: var(--bg-primary);
          flex-shrink: 0;
          box-sizing: border-box;
        }

        .techmart-chat-input {
          flex: 1;
          min-width: 0;
          padding: 13px 17px;
          border-radius: 999px;
          border: 1px solid var(--border-color);
          background: var(--bg-card);
          color: var(--text-primary);
          font-size: 16px;
          outline: none;
          box-sizing: border-box;
        }

        .techmart-chat-input::placeholder {
          color: var(--text-muted);
        }

        .techmart-chat-send {
          padding: 12px 21px;
          border: none;
          border-radius: 999px;
          background: var(--cta-primary);
          color: var(--cta-text);
          font-weight: 700;
          font-size: 15px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .techmart-chat-send:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        @media (min-width: 769px) {
          .techmart-chat-page {
            min-height: 600px;
            height: calc(100vh - 90px);
            max-height: 900px;
            max-width: 1100px;
            margin: 0 auto;
            border-left: 1px solid var(--border-color);
            border-right: 1px solid var(--border-color);
          }
        }

        @media (max-width: 768px) {
          .techmart-chat-page {
            height: calc(100dvh - 64px - 65px);
            height: calc(100vh - 64px - 65px);
            height: calc(100dvh - 64px - 65px);
            min-height: 350px;
          }

          .techmart-chat-messages {
            padding: 12px;
          }

          .techmart-chat-composer {
            padding-left: 10px;
            padding-right: 10px;
          }

          .techmart-chat-send {
            padding-left: 17px;
            padding-right: 17px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .techmart-chat-dot {
            animation: none;
          }
        }
      `}</style>

      <div className="techmart-chat-page">
        <header style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "14px 16px",
          background: "var(--cta-primary)",
          color: "var(--cta-text)",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
            <span style={{ fontSize: 25 }}>🤖</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>TechMart AI</div>
              <div style={{ fontSize: 12, color: "#dcfce7" }}>Online assistant</div>
            </div>
          </div>

          <button
            onClick={() => navigate(-1)}
            style={{
              background: "rgba(255,255,255,.2)",
              border: "none",
              color: "#fff",
              padding: "8px 15px",
              borderRadius: 20,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Back
          </button>
        </header>

        <div className="techmart-chat-messages">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`techmart-chat-bubble ${
                msg.sender === "user"
                  ? "techmart-chat-user"
                  : msg.sender === "product"
                  ? "techmart-chat-product"
                  : msg.sender === "balance"
                  ? "techmart-chat-balance"
                  : "techmart-chat-bot"
              }`}
            >
              {msg.sender === "product" && (
                <div style={{ fontSize: 11, color: "var(--brand-accent-text)", fontWeight: 800, marginBottom: 4 }}>
                  PRODUCT RECOMMENDATION
                </div>
              )}
              {msg.sender === "balance" && (
                <div style={{ fontSize: 11, color: "#16a34a", marginBottom: 4 }}>
                  TECHMART PAY
                </div>
              )}
              {msg.text}
            </div>
          ))}

          {typing && (
            <div className="techmart-chat-typing" aria-label="Assistant is typing">
              <span className="techmart-chat-dot" />
              <span className="techmart-chat-dot" />
              <span className="techmart-chat-dot" />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form
          className="techmart-chat-composer"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
        >
          <input
            ref={inputRef}
            className="techmart-chat-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Ask me anything..."
            autoComplete="off"
            aria-label="Message TechMart AI"
          />

          <button
            className="techmart-chat-send"
            type="submit"
            disabled={!input.trim() || typing}
          >
            {typing ? "..." : "Send"}
          </button>
        </form>
      </div>
    </>
  );
}
