import { useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import VerifiedBadge from "./VerifiedBadge";
const API = import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com";

export default function Chatbot() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useContext(CartContext);
  const [isOpen, setIsOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState({ isPro: false, remaining: 15, limit: 15, dailyUsage: 0 });
  const [showProBanner, setShowProBanner] = useState(false);
  const [upgradingPro, setUpgradingPro] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hi! I am your TechMart AI Assistant.\n\nI can help you:\n• Shop — \"Find a phone under ₦200k\"\n• Wallet — \"Show my balance\" or \"Split ₦30k between 3 people\"\n• Orders — \"Track my last order\"\n• Actions — \"Buy it now\" or \"Add the cheaper one to cart\"\n• Admin/Seller — \"Show today revenue\" or \"Low stock products\"\n\n🎤 Or just tap the mic and speak!", sender: "bot" }
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [userName, setUserName] = useState("Guest");
  const [userRole, setUserRole] = useState("customer");
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' ? window.innerWidth <= 768 : false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [pinPromptAction, setPinPromptAction] = useState(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [context, setContext] = useState({});
  const [alerts, setAlerts] = useState([]);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const splitInFlightRef = useRef(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const syncUser = () => {
      const token = sessionStorage.getItem("token");
      let user = null;
      try {
        user = JSON.parse(sessionStorage.getItem("user"));
      } catch {
        user = null;
      }

      setUserName(token ? (user?.name?.trim().split(/\s+/)[0] || "Account") : "Guest");
      setUserRole(token ? (user?.role || "customer") : "customer");
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener("techmart-auth-change", syncUser);
    window.addEventListener("focus", syncUser);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("techmart-auth-change", syncUser);
      window.removeEventListener("focus", syncUser);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // Proactive alerts check when chatbot opens
  useEffect(() => {
    if (isOpen && sessionStorage.getItem("token")) {
      fetch(`${API}/api/ai/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${sessionStorage.getItem("token")}` },
        body: JSON.stringify({ message: "check for alerts", context: {}, history: [] })
      }).then(r => r.json()).then(data => {
        if (data.data?.type === "alerts" && data.data.items?.length > 0) {
          setAlerts(data.data.items);
        }
      }).catch(() => {});
    }
  }, [isOpen]);

  const speak = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const clean = text.replace(/\*\*/g, "").replace(/₦/g, "naira ").replace(/\n/g, ". ");
    const utterance = new SpeechSynthesisUtterance(clean);
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => v.lang.startsWith("en")) || voices[0];
    if (preferred) utterance.voice = preferred;
    utterance.lang = "en-NG";
    utterance.rate = 0.9;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { addMessage("Voice input not supported in this browser.", "bot"); return; }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    const recognition = new SR();
    recognition.lang = "en-NG";
    recognition.continuous = false;
    recognition.maxAlternatives = 1;
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput(transcript);
      setTimeout(() => sendMessage(transcript), 300);
    };
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const addMessage = (text, sender, data = null) => {
    setMessages(prev => [...prev, { text, sender, data, id: Date.now() }]);
  };

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    if (!token) return;
    fetch(`${API}/api/ai/pro/status`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(d => setAiStatus(d))
      .catch(() => {});
  }, []);

  const upgradeAIPro = async () => {
    const token = sessionStorage.getItem("token");
    setUpgradingPro(true);
    try {
      const res = await fetch(`${API}/api/ai/pro/upgrade`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) {
        setAiStatus(prev => ({ ...prev, isPro: true, limit: 999, remaining: 999 }));
        setShowProBanner(false);
        addMessage("🎉 AI Pro activated! You now have unlimited AI messages.", "bot");
      } else {
        addMessage(data.error || "Failed to upgrade. Please check your wallet balance.", "bot");
      }
    } catch { addMessage("Failed to upgrade. Please try again.", "bot"); }
    finally { setUpgradingPro(false); }
  };

  const sendMessage = async (overrideMsg) => {
    const token = sessionStorage.getItem("token");
    const message = (overrideMsg || input).trim();
    if (!message) return;
    addMessage(message, "user");
    setInput("");
    setTyping(true);
    if (!token) { setTyping(false); addMessage("Please log in to use the AI Assistant.", "bot"); return; }

    // Track AI usage & check limits
    try {
      const usageRes = await fetch(`${API}/api/ai/track-usage`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      const usageData = await usageRes.json();
      if (usageData.limitReached) {
        setTyping(false);
        setShowProBanner(true);
        addMessage(`⚠️ You've used all ${aiStatus.limit} free AI messages today. Upgrade to AI Pro for ₦2,000/month for unlimited messages! 🚀`, "bot");
        return;
      }
      setAiStatus(prev => ({ ...prev, dailyUsage: usageData.usage, remaining: usageData.remaining }));
    } catch {}

    try {
      const response = await fetch(`${API}/api/ai/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message, history: messages.slice(-8), context })
      });
      const data = await response.json();
      setTyping(false);
      if (data.context) setContext(prev => ({ ...prev, ...data.context }));
      if (data.action === "confirm_buy" || data.data?.type === "confirm_buy") {
        data.action = null;
        data.data = { type: "navigate", path: "/checkout" };
        data.message = "Please review your cart, enter your delivery address and phone number, and complete payment at checkout. No order has been placed.";
      }
      if (data.action) setPendingAction({ action: data.action, data: data.data });
      addMessage(data.message || "Sorry, I could not process that.", "bot", data.data);
      speak(data.message || "");
      if (data.data?.type === "navigate") setTimeout(() => navigate(data.data.path), 1500);
      if (data.data?.type === "add_to_cart") {
        const added = addToCart(data.data.product);

        if (!added) {
          const msg = "Please log in to add products to your cart.";
          addMessage(msg, "bot");
          speak(msg);
        }
      }
    } catch { setTyping(false); addMessage("Connection error. Please try again.", "bot"); }
  };

  const executeAction = async (action, actionData, pin) => {
    const token = sessionStorage.getItem("token");

    if (["confirm_transfer", "confirm_split"].includes(action) && !token) {
      setPendingAction(null);
      setPinPromptAction(null);
      setPinInput("");
      addMessage("Please log in to use wallet transfers.", "bot");
      return;
    }
    if (action === "confirm_transfer") {
      if (!pin) { setPinPromptAction({ action, actionData }); return; }
      setPendingAction(null);
      try {
        const res = await fetch(`${API}/api/pay/send`, { method:"POST", headers:{"Content-Type":"application/json", Authorization:`Bearer ${token}`}, body: JSON.stringify({ recipientEmail: actionData.recipientEmail, amount: actionData.amount, note: actionData.note, pin }) });
        const data = await res.json();
        const msg = data.success ? `Transfer successful! ${data.message}` : `Transfer failed: ${data.error}`;
        addMessage(msg, "bot"); speak(msg);
      } catch { addMessage("Transfer failed.", "bot"); }
      return;
    }
    if (action === "confirm_split") {
      if (!pin) { setPinPromptAction({ action, actionData }); return; }
      if (splitInFlightRef.current) return;

      splitInFlightRef.current = true;
      setPendingAction(null);

      let storedUser = {};
      try {
        storedUser = JSON.parse(sessionStorage.getItem("user") || "{}");
      } catch {
        storedUser = {};
      }
      const splitUserId = String(storedUser._id || storedUser.id || "");
      if (!splitUserId) {
        splitInFlightRef.current = false;
        addMessage("I couldn't verify your account session. Please log in again before splitting your wallet.", "bot");
        return;
      }

      const splitSignature = JSON.stringify({
        userId: splitUserId,
        amount: Number(actionData.amount),
        recipients: (actionData.recipients || []).map(value =>
          String(value).trim().toLowerCase()
        )
      });
      const storageKey = `techmart:wallet-split:${splitSignature}`;

      try {
        let idempotencyKey = sessionStorage.getItem(storageKey);
        if (!idempotencyKey) {
          idempotencyKey = window.crypto?.randomUUID?.() ||
            `split-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
          sessionStorage.setItem(storageKey, idempotencyKey);
        }

        const res = await fetch(`${API}/api/pay/split`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "Idempotency-Key": idempotencyKey
          },
          body: JSON.stringify({
            amount: actionData.amount,
            recipients: actionData.recipients,
            pin
          })
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          // A client error means this request was rejected, not committed.
          if (res.status >= 400 && res.status < 500 && res.status !== 409) {
            sessionStorage.removeItem(storageKey);
          }
          const msg = `Split failed: ${data.error || "No changes were confirmed."}`;
          addMessage(msg, "bot");
          speak("Split failed");
          return;
        }

        sessionStorage.removeItem(storageKey);
        const details = (data.recipients || [])
          .map(item => `₦${Number(item.amount).toLocaleString()} → ${item.email}`)
          .join("\\n");
        const msg = `Split successful: ₦${Number(data.total).toLocaleString()}\\n${details}`;
        addMessage(msg, "bot");
        speak("Split successful");
      } catch {
        addMessage("The split result could not be confirmed. Check your wallet history before trying again; retrying the same split will reuse its request key.", "bot");
      } finally {
        splitInFlightRef.current = false;
      }
      return;
    }
    setPendingAction(null);
    if (action === "apply_coupon") { navigator.clipboard?.writeText(actionData.code); addMessage(`Coupon **${actionData.code}** copied!`, "bot"); }
    if (action === "start_return") { navigate("/tracking"); addMessage("Taking you to tracking to start the return.", "bot"); }
  };

  const renderMsg = (msg) => {
    const hideSensitiveBalance = msg.data?.type === "balance" && !sessionStorage.getItem("token");
    const sourceText = hideSensitiveBalance
      ? "Please log in to view your wallet balance."
      : (msg.text || "");
    const html = sourceText.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br/>");
    return (
      <div>
        <span dangerouslySetInnerHTML={{ __html: html }} />
        {msg.data?.type === "products" && (
          <div style={{ marginTop:8, display:"flex", flexDirection:"column", gap:6 }}>
            {msg.data.items?.map(p => (
              <div key={p._id} onClick={() => navigate(`/product/${p._id}`)}
                style={{ display:"flex", alignItems:"center", gap:8, background:"var(--bg-secondary)", border:"1px solid var(--border-color)", borderRadius:8, padding:8, cursor:"pointer" }}>
                {p.image && <img src={p.image} alt={p.name} style={{ width:40, height:40, borderRadius:6, objectFit:"cover" }} />}
                <div style={{ flex:1 }}>
                  <p style={{ color:"var(--text-primary)", fontSize:12, fontWeight:600, margin:"0 0 2px" }}>{p.name}<span style={{
  display: "inline-block", marginLeft: 6, fontSize: 10, fontWeight: 700,
  color: p.sellerVerification === "verified" ? "#15803d" : p.sellerVerification === "not_verified" ? "#b45309" : "#64748b"
}}>
  {p.sellerVerification === "verified" ? "✓ Verified seller" : p.sellerVerification === "not_verified" ? "Not verified" : "Status unavailable"}
</span></p>
                  <p style={{ color:"var(--cta-color)", fontSize:12, fontWeight:700, margin:0 }}>₦{p.price?.toLocaleString()} {p.stock <= 3 && <span style={{ color:"#f59e0b", fontSize:10 }}>• {p.stock} left</span>}</p>
                </div>
                <button onClick={e => { e.stopPropagation(); sendMessage(`Add ${p.name} to cart`); }} style={{ background:"var(--cta-primary)", border:"none", color:"var(--cta-text)", borderRadius:6, padding:"4px 8px", fontSize:10, cursor:"pointer" }}>+Cart</button>
              </div>
            ))}
          </div>
        )}
        {msg.data?.type === "compare" && (
          <div style={{ marginTop:8, display:"grid", gridTemplateColumns:"1fr 1fr", gap:6 }}>
            {msg.data.items?.map(p => (
              <div key={p._id} onClick={() => navigate(`/product/${p._id}`)}
                style={{ background: p._id === msg.data.cheaper ? "rgba(34,197,94,0.10)" : "var(--bg-card)", border: `1px solid ${p._id === msg.data.cheaper ? "#22c55e" : "var(--border-color)"}`, borderRadius:8, padding:8, cursor:"pointer", textAlign:"center" }}>
                {p.image && <img src={p.image} alt={p.name} style={{ width:"100%", height:50, objectFit:"cover", borderRadius:4, marginBottom:4 }} />}
                <p style={{ color:"var(--text-primary)", fontSize:11, fontWeight:600, margin:"0 0 2px" }}>{p.name}<span style={{
  display: "inline-block", marginLeft: 6, fontSize: 10, fontWeight: 700,
  color: p.sellerVerification === "verified" ? "#15803d" : p.sellerVerification === "not_verified" ? "#b45309" : "#64748b"
}}>
  {p.sellerVerification === "verified" ? "✓ Verified seller" : p.sellerVerification === "not_verified" ? "Not verified" : "Status unavailable"}
</span></p>
                <p style={{ color:"var(--cta-color)", fontSize:12, fontWeight:700, margin:0 }}>₦{p.price?.toLocaleString()}</p>
                {p._id === msg.data.cheaper && <p style={{ color:"#22c55e", fontSize:10, margin:"2px 0 0", fontWeight:700 }}>✓ Cheaper</p>}
              </div>
            ))}
          </div>
        )}
        {msg.data?.type === "balance" && !hideSensitiveBalance && (
          <div style={{ marginTop:8, background:"rgba(34,197,94,0.10)", border:"1px solid rgba(34,197,94,0.55)", borderRadius:8, padding:10, textAlign:"center" }}>
            <p style={{ color:"var(--text-muted)", fontSize:11, margin:"0 0 2px" }}>Wallet Balance</p>
            <p style={{ color:"#22c55e", fontSize:22, fontWeight:900, margin:0 }}>₦{msg.data.balance?.toLocaleString()}</p>
          </div>
        )}
        {msg.data?.type === "orders" && (
          <div style={{ marginTop:8, display:"flex", flexDirection:"column", gap:6 }}>
            {msg.data.items?.map(o => (
              <div key={o._id} onClick={() => navigate("/tracking")}
                style={{ background:"var(--bg-secondary)", border:"1px solid var(--border-color)", borderRadius:8, padding:8, cursor:"pointer" }}>
                <p style={{ color:"var(--text-primary)", fontSize:12, fontWeight:600, margin:"0 0 2px" }}>#{o.trackingNumber || o._id?.slice(-6)}</p>
                <p style={{ color:"var(--text-muted)", fontSize:11, margin:0 }}>₦{o.amount?.toLocaleString()} • <span style={{ color: o.status==="Delivered"?"#22c55e":o.status==="Cancelled"?"#dc2626":"#f59e0b" }}>{o.status}</span></p>
              </div>
            ))}
          </div>
        )}
        {msg.data?.type === "coupon" && (
          <div onClick={() => executeAction("apply_coupon", msg.data)}
            style={{ marginTop:8, background:"rgba(255,194,26,0.12)", border:"1px solid var(--brand-yellow)", borderRadius:8, padding:10, textAlign:"center", cursor:"pointer" }}>
            <p style={{ color:"var(--cta-color)", fontSize:18, fontWeight:900, margin:"0 0 2px", letterSpacing:3 }}>{msg.data.code}</p>
            <p style={{ color:"var(--text-muted)", fontSize:11, margin:0 }}>Tap to copy</p>
          </div>
        )}
        {msg.data?.type === "descriptions" && (
          <div style={{ marginTop:8, display:"flex", flexDirection:"column", gap:6 }}>
            {msg.data.items?.map((d, i) => (
              <div key={i} style={{ background:"var(--bg-secondary)", border:"1px solid var(--border-color)", borderRadius:8, padding:8 }}>
                <p style={{ color:"var(--cta-color)", fontSize:11, fontWeight:700, margin:"0 0 4px" }}>{d.name}</p>
                <p style={{ color:"var(--text-secondary)", fontSize:11, margin:0 }}>{d.description}</p>
              </div>
            ))}
          </div>
        )}
        {msg.data?.type === "users" && (
          <div style={{ marginTop:8, display:"flex", flexDirection:"column", gap:4 }}>
            {msg.data.items?.map((u, i) => (
              <div key={i} style={{ background:"var(--bg-secondary)", border:"1px solid var(--border-color)", borderRadius:8, padding:8 }}>
                <p style={{ color:"var(--text-primary)", fontSize:12, fontWeight:600, margin:"0 0 2px" }}>{u.name} <span style={{ color:"var(--text-muted)", fontWeight:400 }}>({u.email})</span></p>
                {u.fraudScore && <p style={{ color:"#dc2626", fontSize:11, margin:0 }}>Fraud score: {u.fraudScore} {u.reason && `• ${u.reason}`}</p>}
              </div>
            ))}
          </div>
        )}
        {pendingAction?.action === "confirm_transfer" && msg.data?.type === "confirm_transfer" && (
          <div style={{ marginTop:8, display:"flex", gap:6 }}>
            <button onClick={() => executeAction("confirm_transfer", pendingAction.data)} style={{ flex:1, padding:8, background:"var(--cta-primary)", color:"var(--cta-text)", border:"none", borderRadius:8, cursor:"pointer", fontWeight:700, fontSize:12 }}>Confirm</button>
            <button onClick={() => { setPendingAction(null); addMessage("Cancelled.", "bot"); }} style={{ flex:1, padding:8, background:"var(--bg-input)", color:"var(--text-muted)", border:"1px solid var(--border-color)", borderRadius:8, cursor:"pointer", fontSize:12 }}>Cancel</button>
          </div>
        )}
        {pendingAction?.action === "confirm_split" && msg.data?.type === "confirm_split" && (
          <div style={{ marginTop:8, display:"flex", gap:6 }}>
            <button onClick={() => executeAction("confirm_split", pendingAction.data)} style={{ flex:1, padding:8, background:"var(--cta-primary)", color:"var(--cta-text)", border:"none", borderRadius:8, cursor:"pointer", fontWeight:700, fontSize:12 }}>Split Now</button>
            <button onClick={() => { setPendingAction(null); addMessage("Cancelled.", "bot"); }} style={{ flex:1, padding:8, background:"var(--bg-input)", color:"var(--text-muted)", border:"1px solid var(--border-color)", borderRadius:8, cursor:"pointer", fontSize:12 }}>Cancel</button>
          </div>
        )}
      </div>
    );
  };

  const quickActions = [
    { label: "💰 Balance", msg: "Show my wallet balance" },
    { label: "📦 Orders", msg: "Track my last order" },
    { label: "🔍 Search", msg: "Find me a product" },
    { label: "🏷️ Coupon", msg: "Apply the best coupon" },
    { label: "⚠️ Alerts", msg: "Check for alerts" },
    ...(userRole === "admin" ? [{ label: "📊 Revenue", msg: "Show today revenue" }, { label: "🚨 Fraud", msg: "List suspicious accounts" }] : []),
    ...(userRole === "seller" ? [{ label: "📉 Stock", msg: "Show low stock products" }, { label: "✍️ Describe", msg: "Generate descriptions for new products" }] : []),
  ];

  if (location.pathname === "/chat") return null;

  if (isMobile) {
    return (
      <button onClick={() => navigate("/chat")}
        style={{ position:"fixed", bottom:"calc(104px + env(safe-area-inset-bottom, 0px))", right:"max(16px, calc(env(safe-area-inset-right, 0px) + 12px))", width:"52px", height:"52px", borderRadius:"50%", background:"var(--cta-primary)", border:"none", fontSize:"22px", cursor:"pointer", boxShadow:"0 4px 20px rgba(255,194,26,0.35)", zIndex:9998, display:"flex", alignItems:"center", justifyContent:"center" }}>
        🤖
      </button>
    );
  }

  return (
    <>
      <style>{`@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}} @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}} @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <button onClick={() => setIsOpen(o => !o)}
        style={{ position:"fixed", bottom:"24px", right:"24px", width:"52px", height:"52px", borderRadius:"50%", background:"var(--cta-primary)", border:"none", fontSize:"22px", cursor:"pointer", boxShadow:"0 4px 20px rgba(255,194,26,0.35)", zIndex:9998, display:"flex", alignItems:"center", justifyContent:"center" }}>
        {isOpen ? "✕" : "🤖"}
        {alerts.length > 0 && !isOpen && <span style={{ position:"absolute", top:-4, right:-4, background:"#dc2626", color:"var(--text-primary)", borderRadius:"50%", width:16, height:16, fontSize:10, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700 }}>{alerts.length}</span>}
      </button>

      {isOpen && (
        <div style={{ position:"fixed", bottom:"90px", right:"24px", width:"380px", height:"560px", background:"var(--bg-primary)", border:"1px solid var(--border-light)", borderRadius:"16px", display:"flex", flexDirection:"column", zIndex:9999, boxShadow:"0 20px 60px rgba(0,0,0,0.8)", overflow:"hidden", animation:"fadeIn 0.2s ease" }}>
          {/* HEADER */}
          <div style={{ padding:"14px 16px", background:"var(--cta-primary)", display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:20 }}>{speaking ? "🔊" : "🤖"}</span>
              <div>
                <p style={{ color:"var(--cta-text)", fontWeight:800, fontSize:14, margin:0 }}>TechMart AI</p>
                <p style={{ color:"rgba(23,23,23,0.78)", fontSize:11, margin:0 }}>Smart Assistant • {userName} {userRole !== "customer" && `• ${userRole}`}</p>
              </div>
            </div>
            <div style={{ display:"flex", gap:6 }}>
              {speaking && <button onClick={() => window.speechSynthesis?.cancel()} style={{ background:"rgba(0,0,0,0.2)", border:"none", color:"var(--cta-text)", borderRadius:6, padding:"4px 8px", cursor:"pointer", fontSize:11 }}>Stop</button>}
              <button onClick={() => setIsOpen(false)} style={{ background:"none", border:"none", color:"var(--cta-text)", fontSize:18, cursor:"pointer" }}>✕</button>
            </div>
          </div>

          {/* ALERTS BAR */}
          {alerts.length > 0 && (
            <div style={{ background:"var(--bg-card)", borderBottom:"1px solid #f59e0b", padding:"6px 12px", display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ fontSize:12 }}>⚠️</span>
              <p style={{ color:"var(--cta-color)", fontSize:11, margin:0, flex:1 }}>{alerts[0]}</p>
              <button onClick={() => setAlerts(a => a.slice(1))} style={{ background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer", fontSize:14 }}>✕</button>
            </div>
          )}

          {/* MESSAGES */}
          <div style={{ flex:1, overflowY:"auto", padding:12, display:"flex", flexDirection:"column", gap:8 }}>
            {messages.map((msg, i) => (
              <div key={msg.id || i} style={{ display:"flex", justifyContent: msg.sender === "user" ? "flex-end" : "flex-start", animation:"fadeIn 0.2s ease" }}>
                <div style={{ maxWidth:"88%", padding:"10px 12px", borderRadius: msg.sender === "user" ? "12px 12px 0 12px" : "12px 12px 12px 0", background: msg.sender === "user" ? "var(--cta-primary)" : "var(--bg-card)", border: msg.sender === "bot" ? "1px solid var(--border-color)" : "none", color: msg.sender === "user" ? "var(--cta-text)" : "var(--text-primary)", fontSize:13, lineHeight:1.5 }}>
                  {renderMsg(msg)}
                  {msg.sender === "bot" && !(msg.data?.type === "balance" && !sessionStorage.getItem("token")) && <button onClick={() => speak(msg.data?.type === "balance" && !sessionStorage.getItem("token") ? "Please log in to view your wallet balance." : msg.text)} style={{ background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer", fontSize:11, marginTop:4, padding:0 }}>🔊</button>}
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display:"flex", justifyContent:"flex-start" }}>
                <div style={{ background:"var(--bg-card)", border:"1px solid var(--border-light)", borderRadius:12, padding:"10px 14px", display:"flex", gap:4, alignItems:"center" }}>
                  {[0,1,2].map(i => <div key={i} style={{ width:6, height:6, borderRadius:"50%", background:"var(--cta-primary)", animation:`bounce 0.8s ease ${i*0.2}s infinite` }} />)}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* QUICK ACTIONS */}
          <div className="hide-scrollbar" style={{ padding:"6px 10px", borderTop:"1px solid var(--border-color)", display:"flex", gap:5, overflowX:"auto", flexShrink:0 }}>
            {quickActions.map((q, i) => (
              <button key={i} onClick={() => sendMessage(q.msg)}
                style={{ whiteSpace:"nowrap", padding:"4px 10px", background:"var(--bg-card)", border:"1px solid var(--border-color)", borderRadius:20, color:"var(--text-muted)", fontSize:11, cursor:"pointer", flexShrink:0 }}>
                {q.label}
              </button>
            ))}
          </div>

          {/* INPUT */}
          <div style={{ padding:"10px 12px", borderTop:"1px solid var(--border-color)", display:"flex", gap:8, alignItems:"center", flexShrink:0 }}>
            <button onClick={startVoice}
              style={{ width:36, height:36, borderRadius:"50%", background: listening ? "#dc2626" : "var(--bg-secondary)", border:"1px solid var(--border-color)", color: listening ? "#fff" : "var(--text-secondary)", cursor:"pointer", fontSize:16, flexShrink:0, animation: listening ? "pulse 1s infinite" : "none" }}>
              🎤
            </button>
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
              placeholder={listening ? "Listening..." : "Ask anything..."}
              style={{ flex:1, background:"var(--bg-secondary)", border:"1px solid var(--border-color)", borderRadius:10, padding:"8px 12px", color:"var(--text-primary)", fontSize:13, outline:"none" }} />
            <button onClick={() => sendMessage()}
              style={{ width:36, height:36, borderRadius:"50%", background:"var(--cta-primary)", border:"none", color:"var(--cta-text)", cursor:"pointer", fontSize:16, flexShrink:0 }}>
              ➤
            </button>
          </div>
        </div>
      )}

      {pinPromptAction && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:99999 }}>
          <div style={{ background:"var(--bg-card)", border:"1px solid var(--border-color)", borderRadius:16, padding:"28px 24px", width:280, textAlign:"center" }}>
            <h3 style={{ color:"var(--text-primary)", marginBottom:8, fontSize:16 }}>🔐 Enter Wallet PIN</h3>
            <p style={{ color:"var(--text-muted)", fontSize:12, marginBottom:16 }}>Confirm your 4-digit PIN to continue</p>
            <input type="password" maxLength={4} placeholder="4 digits" value={pinInput}
              onChange={e => { setPinInput(e.target.value.replace(/[^0-9]/g, "")); setPinError(""); }}
              style={{ width:"100%", padding:"10px", textAlign:"center", fontSize:22, letterSpacing:8, borderRadius:10, border:"1px solid var(--border-color)", background:"var(--bg-secondary)", color:"var(--text-primary)", marginBottom:8, boxSizing:"border-box" }} />
            {pinError && <p style={{ color:"#f87171", fontSize:12, marginBottom:8 }}>{pinError}</p>}
            <button onClick={() => {
              if (pinInput.length !== 4) { setPinError("Enter 4-digit PIN"); return; }
              const { action, actionData } = pinPromptAction;
              setPinPromptAction(null);
              const pin = pinInput;
              setPinInput("");
              executeAction(action, actionData, pin);
            }} style={{ width:"100%", padding:10, background:"var(--cta-primary)", color:"var(--cta-text)", border:"none", borderRadius:10, cursor:"pointer", fontWeight:700, marginBottom:8 }}>Confirm</button>
            <button onClick={() => { setPinPromptAction(null); setPinInput(""); setPinError(""); }} style={{ background:"none", border:"none", color:"var(--text-muted)", cursor:"pointer", fontSize:12 }}>Cancel</button>
          </div>
        </div>
      )}
    </>
  );
}
