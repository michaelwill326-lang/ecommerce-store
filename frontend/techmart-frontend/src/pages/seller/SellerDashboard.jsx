import { useState, useEffect } from "react";
import EmptyState from "../../components/EmptyState";
import Badge from "../../components/Badge";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import AIDescriptionGenerator from "../../components/AIDescriptionGenerator";
import PassportEditor from "../../components/PassportEditor";
import { FEATURES } from "../../config/features";
const API = import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com";

export default function SellerDashboard() {
  const navigate = useNavigate();
  const token = sessionStorage.getItem("sellerToken");
  const seller = (() => { try { return JSON.parse(localStorage.getItem("seller") || "{}"); } catch { return {}; } })();
  const headers = { Authorization: `Bearer ${token}` };
  const [tab, setTab] = useState("Overview");
  const [passportFor, setPassportFor] = useState(null);
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [enhanced, setEnhanced] = useState(null);
  const [enhancedLoading, setEnhancedLoading] = useState(false);
  const [payouts, setPayouts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: "", price: "", description: "", category: "", stock: "" });
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [verificationBusy, setVerificationBusy] = useState("");
  const [guarantors, setGuarantors] = useState([
    { name: "", phone: "", relationship: "", consent: false }
  ]);
  const [storefront, setStorefront] = useState({ storeDescription: "", storeLocation: "", storeBanner: "", storeLogo: "", storeColor: "#ffc21a" });
  const [newPayout, setNewPayout] = useState({ amount: "", bankName: "", accountNumber: "", accountName: "" });
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [disputeReply, setDisputeReply] = useState("");
  const [selectedThread, setSelectedThread] = useState(null);
  const [msgReply, setMsgReply] = useState("");

  useEffect(() => {
    if (!token) { navigate("/seller/login"); return; }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [dashRes, analyticsRes, payoutsRes, disputesRes, messagesRes, ordersRes] = await Promise.all([
        axios.get(`${API}/api/seller/dashboard`, { headers }),
        axios.get(`${API}/api/seller/analytics`, { headers }),
        axios.get(`${API}/api/seller/payouts`, { headers }),
        axios.get(`${API}/api/seller/disputes`, { headers }),
        axios.get(`${API}/api/seller/messages`, { headers }),
        axios.get(`${API}/api/seller/orders`, { headers })
          .catch(err => {
            console.warn("Seller order history unavailable:", err.message);
            return { data: { orders: [] } };
          }),
      ]);
      setData(dashRes.data);
      setAnalytics(analyticsRes.data);
      setPayouts(payoutsRes.data || []);
      setOrders(ordersRes.data?.orders || []);
      // Load saved bank details
      try {
        const bankRes = await axios.get(`${API}/api/seller/bank-details`, { headers });
        if (bankRes.data?.bank?.accountName) setBankDetails(bankRes.data.bank);
      } catch {}
      setDisputes(disputesRes.data || []);
      setMessages(messagesRes.data || []);
      setStorefront({
        storeDescription: dashRes.data.seller?.storeDescription || "",
        storeLocation: dashRes.data.seller?.storeLocation || "",
        storeBanner: dashRes.data.seller?.storeBanner || "",
        storeLogo: dashRes.data.seller?.storeLogo || "",
        storeColor: dashRes.data.seller?.storeColor || "#ffc21a",
      });
    } catch (err) {
      if (err.response?.status === 401) navigate("/seller/login");
    } finally { setLoading(false); }
  };

  const submitVerificationFile = async (e, endpoint, fieldName, busyKey, successMessage) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setMsg("");
    setVerificationBusy(busyKey);
    try {
      await axios.post(`${API}${endpoint}`, formData, { headers });
      setMsg(successMessage);
      form.reset();
      await fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.error || "Verification submission failed. Please try again.");
    } finally {
      setVerificationBusy("");
    }
  };

  const submitGuarantors = async (e) => {
    e.preventDefault();
    setMsg("");
    setVerificationBusy("guarantors");
    try {
      await axios.post(
        `${API}/api/seller/verification/guarantors`,
        { references: guarantors },
        { headers }
      );
      setMsg("Guarantor references submitted for review.");
      await fetchAll();
    } catch (err) {
      setMsg(err.response?.data?.error || "Guarantor submission failed.");
    } finally {
      setVerificationBusy("");
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach(f => formData.append("images", f));
      const res = await axios.post(`${API}/api/admin/products/upload-images`, formData, { headers: { ...headers, "Content-Type": "multipart/form-data" } });
      setImages(prev => [...prev, ...res.data.urls]);
      setMsg(`✅ ${res.data.urls.length} image${res.data.urls.length > 1 ? "s" : ""} uploaded successfully!`);
    } catch { setMsg("❌ Image upload failed. Max 5MB per image, JPG/PNG only."); }
    finally { setUploading(false); }
  };

  const [variants, setVariants] = useState([{
    name: "", color: "", size: "", storage: "", ram: "", battery: "",
    grade: "", workingStatus: "", condition: "New", price: "", stock: ""
  }]);

  const addVariant = () => setVariants(prev => [...prev, {
    name: "", color: "", size: "", storage: "", ram: "", battery: "",
    grade: "", workingStatus: "", condition: "New", price: "", stock: ""
  }]);
  const removeVariant = (i) => setVariants(prev => prev.filter((_, j) => j !== i));
  const updateVariant = (i, field, value) => setVariants(prev => prev.map((v, j) => j === i ? { ...v, [field]: value } : v));

  const fetchEnhanced = async () => {
    setEnhancedLoading(true);
    try {
      const res = await axios.get(`${API}/api/seller/analytics/enhanced`, { headers });
      setEnhanced(res.data);
    } catch { setMsg("Failed to load enhanced analytics"); }
    finally { setEnhancedLoading(false); }
  };

  const addProduct = async () => {
    setMsg("");
    if (!newProduct.name || !newProduct.price || !newProduct.stock) { setMsg("Name, price and stock are required"); return; }
    try {
      const formData = new FormData();
      formData.append("name", newProduct.name);
      formData.append("price", newProduct.price);
      formData.append("stock", newProduct.stock);
      formData.append("category", newProduct.category || "");
      formData.append("description", newProduct.description || "");
      formData.append("images", JSON.stringify(images));
      formData.append("variants", JSON.stringify(variants.filter(v => v.price && v.stock)));
      const res = await axios.post(`${API}/api/seller/products`, formData, { headers: { ...headers, "Content-Type": "multipart/form-data" } });
      setData(prev => ({ ...prev, products: [res.data.data, ...(prev?.products || [])] }));
      setShowAddProduct(false);
      setNewProduct({ name: "", price: "", description: "", category: "", stock: "" });
      setVariants([{
        name: "", color: "", size: "", storage: "", ram: "", battery: "",
        grade: "", workingStatus: "", condition: "New", price: "", stock: ""
      }]);
      setImages([]);
      setMsg("✅ Product added successfully!");
    } catch (err) { setMsg(err.response?.data?.error || "Failed to add product"); }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`${API}/api/seller/products/${id}`, { headers });
      setData(prev => ({ ...prev, products: prev.products.filter(p => p._id !== id) }));
    } catch { setMsg("Failed to delete product"); }
  };

  const saveStorefront = async () => {
    try {
      await axios.put(`${API}/api/seller/storefront`, storefront, { headers });
      setMsg("Storefront updated!");
    } catch { setMsg("Failed to update storefront"); }
  };

  const requestPayout = async () => {
    setMsg("");
    if (!newPayout.amount || !newPayout.bankName || !newPayout.accountNumber || !newPayout.accountName) {
      setMsg("All payout fields are required"); return;
    }
    try {
      const res = await axios.post(`${API}/api/seller/payouts`, newPayout, { headers });
      setPayouts([res.data.data, ...payouts]);
      setNewPayout({ amount: "", bankName: "", accountNumber: "", accountName: "" });
      setMsg("Payout request submitted!");
    } catch (err) { setMsg(err.response?.data?.error || "Failed to request payout"); }
  };

  const replyDispute = async () => {
    if (!disputeReply.trim()) return;
    try {
      const res = await axios.post(`${API}/api/seller/disputes/${selectedDispute._id}/reply`, {
        message: disputeReply
      }, { headers });
      setSelectedDispute(res.data.data);
      setDisputeReply("");
    } catch { setMsg("Failed to send reply"); }
  };

  const replyMessage = async () => {
    if (!msgReply.trim()) return;
    try {
      const res = await axios.post(`${API}/api/seller/messages/${selectedThread._id}/reply`, { message: msgReply }, { headers });
      setSelectedThread(res.data.data);
      setMsgReply("");
    } catch { setMsg("Failed to send reply"); }
  };

  const [sellerWallet, setSellerWallet] = useState(null);
  const [sponsored, setSponsored] = useState([]);
  const [sponsoredLoading, setSponsoredLoading] = useState(false);
  const [withdrawForm, setWithdrawForm] = useState({ amount: "", bankCode: "", accountNumber: "", accountName: "", bankName: "" });
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [banks, setBanks] = useState([]);
  const [withdrawBankSearch, setWithdrawBankSearch] = useState("");
  const [bankFormSearch, setBankFormSearch] = useState("");
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [bankDetails, setBankDetails] = useState(null);
  const [bankForm, setBankForm] = useState({ bankCode: "", bankName: "", accountNumber: "", accountName: "" });
  const [bankVerifying, setBankVerifying] = useState(false);
  const [bankSaving, setBankSaving] = useState(false);
  const [bankMsg, setBankMsg] = useState("");

  if (loading) return <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-primary)" }}>Loading...</div>;

  const inp = { width: "100%", padding: "12px 16px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: "10px", color: "var(--text-primary)", fontSize: "14px", outline: "none", boxSizing: "border-box", marginBottom: "12px" };
  const TABS = ["Overview", "Verification", "Analytics", "Orders", "Products", "Storefront", "Wallet", "Payouts", "Disputes", "Messages", "Promote"];

  const ordersNeedingAction = orders.filter(order => ["Paid", "Processing"].includes(order.status)).length;
  const activeDisputes = disputes.filter(dispute => ["open", "seller_responded"].includes(dispute.status)).length;
  const repliesNeeded = messages.filter(thread => {
    const latestMessage = thread.messages?.[thread.messages.length - 1];
    return latestMessage?.senderType === "customer";
  }).length;

  const statCards = [
    { label: "Revenue", value: `N${(analytics?.revenue || 0).toLocaleString()}`, color: "var(--text-primary)" },
    { label: "Net (after commission)", value: `N${(analytics?.netRevenue || 0).toLocaleString()}`, color: "#22c55e" },
    { label: "Orders", value: analytics?.totalOrders || 0, color: "#3b82f6" },
    { label: "Products", value: analytics?.totalProducts || 0, color: "#a855f7" },
    { label: "Avg Rating", value: analytics?.avgRating || "N/A", color: "#f59e0b" },
    { label: "Fulfillment", value: `${analytics?.fulfillmentRate || 0}%`, color: "#22c55e" },
  ];

  return (
    <div className="seller-dashboard-shell" style={{ minHeight: "100vh", background: "var(--bg-primary)", padding: "16px", paddingBottom: "40px" }}>
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {data?.seller?.storeLogo && <img src={data.seller.storeLogo} style={{ width: "40px", height: "40px", borderRadius: "8px", objectFit: "cover" }} />}
          <div>
            <h1 style={{ color: "var(--text-primary)", fontSize: "20px", fontWeight: "900", margin: 0 }}>{seller.storeName}</h1>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {data?.seller?.verified && <Badge tone="good">VERIFIED</Badge>}
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>{seller.email}</p>
            </div>
          </div>
        </div>
        <button onClick={() => { sessionStorage.removeItem("sellerToken"); localStorage.removeItem("seller"); navigate("/seller/login"); }}
          style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", color: "var(--text-muted)", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", fontSize: "13px" }}>
          Logout
        </button>
      </div>

      {/* TABS */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "20px", overflowX: "auto", paddingBottom: "4px" }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 14px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "600", fontSize: "13px", whiteSpace: "nowrap", background: tab === t ? "var(--cta-primary)" : "var(--bg-secondary)", color: tab === t ? "#171717" : "var(--text-secondary)" }}>{t}</button>
        ))}
      </div>

      {msg && <div style={{ background: msg.includes("Failed") || msg.includes("required") ? "rgba(220,38,38,0.10)" : "rgba(34,197,94,0.10)", border: `1px solid ${msg.includes("Failed") || msg.includes("required") ? "#dc2626" : "#22c55e"}`, color: "var(--text-primary)", padding: "12px 16px", borderRadius: "10px", fontSize: "14px", marginBottom: "16px" }}>{msg}</div>}

      {/* OVERVIEW */}
      {tab === "Overview" && (
        <div>
          <div style={{ marginBottom: "20px" }}>
            <h3 style={{ color: "var(--text-primary)", fontSize: "15px", margin: "0 0 10px" }}>Action Center</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "10px" }}>
              {[
                { label: "Orders needing attention", detail: "Paid or processing orders", count: ordersNeedingAction, target: "Orders", symbol: "📦" },
                { label: "Active disputes", detail: "Disputes awaiting resolution", count: activeDisputes, target: "Disputes", symbol: "⚖️" },
                { label: "Buyer replies needed", detail: "Latest message from a buyer", count: repliesNeeded, target: "Messages", symbol: "💬" },
              ].map(item => (
                <button key={item.target} onClick={() => setTab(item.target)}
                  style={{ textAlign: "left", padding: "14px", background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", cursor: "pointer", color: "var(--text-primary)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "700" }}>{item.symbol} {item.label}</span>
                    <span style={{ fontSize: "20px", fontWeight: "800", color: "var(--cta-primary)" }}>{item.count}</span>
                  </div>
                  <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "7px 0 0" }}>{item.detail} →</p>
                </button>
              ))}
            </div>
          </div>
          {/* SELLER VERIFICATION OVERVIEW */}
          {data?.verificationSummary && (() => {
            const checks = data.verificationSummary.checks || {};
            const items = [
              ...(data.seller?.sellerType === "business"
                ? [{ key: "cac", label: "Business registration (CAC)" }]
                : []),
              { key: "bank", label: "Bank account verification" },
              { key: "ninFaceMatch", label: "NIN and face match" },
              { key: "guarantors", label: "Guarantor references" },
              { key: "liveAddress", label: "Live address verification" },
              { key: "shop", label: "Physical shop verification" },
            ];
            const completed = items.filter(item => checks[item.key]).length;
            const allChecksComplete = completed === items.length;

            return (
              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "12px" }}>
                  <div>
                    <h3 style={{ color: "var(--text-primary)", fontSize: "15px", margin: "0 0 5px" }}>Seller Verification</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>
                      {completed} of {items.length} required checks completed
                    </p>
                  </div>
                  <Badge tone={data.seller?.verified ? "good" : "warn"}>
                    {data.seller?.verified ? "VERIFIED" : "IN PROGRESS"}
                  </Badge>
                </div>
                <div style={{ height: "7px", background: "var(--bg-secondary)", borderRadius: "10px", overflow: "hidden", marginBottom: "12px" }}>
                  <div style={{ width: `${items.length ? (completed / items.length) * 100 : 0}%`, height: "100%", background: "var(--cta-primary)", borderRadius: "10px" }} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "9px" }}>
                  {items.map(item => (
                    <div key={item.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", padding: "10px", border: "1px solid var(--border-color)", borderRadius: "8px" }}>
                      <span style={{ color: "var(--text-primary)", fontSize: "12px" }}>{item.label}</span>
                      <span style={{ color: checks[item.key] ? "#16a34a" : "#d97706", fontSize: "11px", fontWeight: "700", whiteSpace: "nowrap" }}>
                        {checks[item.key] ? "✓ Complete" : "Pending"}
                      </span>
                    </div>
                  ))}
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "12px 0 0" }}>
                  {data.seller?.verified
                    ? "Your seller verification is complete."
                    : allChecksComplete
                      ? "All checks are complete. Final seller approval is still required before your verified badge activates."
                      : "Outstanding checks must be completed and reviewed before your verified badge can activate."}
                </p>
              </div>
            );
          })()}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "12px", marginBottom: "20px" }}>
            {statCards.map((s, i) => (
              <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 6px", textTransform: "uppercase" }}>{s.label}</p>
                <p style={{ color: s.color, fontSize: "20px", fontWeight: "800", margin: 0 }}>{s.value}</p>
              </div>
            ))}
          </div>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
            <h3 style={{ color: "var(--text-primary)", marginBottom: "12px", fontSize: "15px" }}>Top Products</h3>
            {(analytics?.topProducts || []).length === 0 ? <p style={{ color: "var(--text-muted)" }}>No sales yet.</p> : (
              analytics.topProducts.map((p, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border-light)" }}>
                  <span style={{ color: "var(--text-primary)", fontSize: "14px" }}>{p.name}</span>
                  <span style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px" }}>N{p.revenue.toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
            <h3 style={{ color: "var(--text-primary)", marginBottom: "12px", fontSize: "15px" }}>Performance</h3>
            {[
              { label: "Total Reviews", value: analytics?.totalReviews || 0 },
              { label: "Open Disputes", value: analytics?.disputes || 0 },
              { label: "Resolved Disputes", value: analytics?.resolvedDisputes || 0 },
              { label: "Commission Rate", value: `${analytics?.commission || 10}%` },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border-light)" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>{item.label}</span>
                <span style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "13px" }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ANALYTICS */}

      {tab === "Verification" && (
        <div style={{ display: "grid", gap: "16px", maxWidth: "850px" }}>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "18px" }}>
            <h3 style={{ color: "var(--text-primary)", margin: "0 0 8px" }}>Seller verification</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", lineHeight: 1.6, margin: 0 }}>
              Submit genuine business, guarantor, address and shop evidence. Submissions are private and remain pending until reviewed by TechMart.
            </p>
          </div>

          {data?.seller?.sellerType === "business" && (
            <form onSubmit={(e) => submitVerificationFile(e, "/api/seller/verification/cac", "cacEvidence", "cac", "CAC evidence submitted for review.")}
              style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "18px" }}>
              <h3 style={{ color: "var(--text-primary)", margin: "0 0 12px" }}>1. CAC business registration</h3>
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: "13px", marginBottom: "6px" }}>Registered business name</label>
              <input name="legalName" required defaultValue={data?.seller?.businessLegalName || seller.businessLegalName || ""}
                style={{ width: "100%", padding: "11px", marginBottom: "12px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" }} />
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: "13px", marginBottom: "6px" }}>CAC registration number</label>
              <input name="registrationNumber" required defaultValue={data?.seller?.cacRegistrationNumber || seller.cacRegistrationNumber || ""}
                style={{ width: "100%", padding: "11px", marginBottom: "12px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" }} />
              <label style={{ display: "block", color: "var(--text-secondary)", fontSize: "13px", marginBottom: "6px" }}>CAC certificate (PDF, JPEG, PNG or WebP; max 5 MB)</label>
              <input name="cacEvidence" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                style={{ display: "block", color: "var(--text-primary)", marginBottom: "14px" }} />
              <button disabled={!!verificationBusy} style={{ padding: "11px 18px", border: 0, borderRadius: "8px", background: "var(--cta-primary)", color: "#171717", fontWeight: 700, cursor: "pointer" }}>
                {verificationBusy === "cac" ? "Submitting…" : "Submit CAC evidence"}
              </button>
            </form>
          )}

          <form onSubmit={submitGuarantors}
            style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "18px" }}>
            <h3 style={{ color: "var(--text-primary)", margin: "0 0 8px" }}>2. Guarantor / community references</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 14px" }}>
              Provide 1–3 references. The consent checkbox is your declaration that you have permission to provide their contact details; TechMart may contact them independently.
            </p>
            {guarantors.map((reference, index) => (
              <div key={index} style={{ padding: "12px", marginBottom: "10px", border: "1px solid var(--border-color)", borderRadius: "8px" }}>
                <strong style={{ color: "var(--text-primary)", fontSize: "13px" }}>Reference {index + 1}</strong>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "9px", marginTop: "10px" }}>
                  {[
                    ["name", "Full name", "text"],
                    ["phone", "Phone number", "tel"],
                    ["relationship", "Relationship", "text"]
                  ].map(([field, label, type]) => (
                    <label key={field} style={{ color: "var(--text-secondary)", fontSize: "12px" }}>
                      {label}
                      <input type={type} required value={reference[field]}
                        onChange={e => setGuarantors(current => current.map((item, i) => i === index ? { ...item, [field]: e.target.value } : item))}
                        style={{ display: "block", width: "100%", boxSizing: "border-box", padding: "10px", marginTop: "5px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" }} />
                    </label>
                  ))}
                </div>
                <label style={{ display: "flex", gap: "8px", alignItems: "flex-start", color: "var(--text-secondary)", fontSize: "12px", marginTop: "12px" }}>
                  <input type="checkbox" required checked={reference.consent}
                    onChange={e => setGuarantors(current => current.map((item, i) => i === index ? { ...item, consent: e.target.checked } : item))} />
                  I confirm I have permission to submit this person's details and request that TechMart contact them.
                </label>
                {guarantors.length > 1 && (
                  <button type="button" onClick={() => setGuarantors(current => current.filter((_, i) => i !== index))}
                    style={{ marginTop: "9px", padding: "6px 10px", borderRadius: "6px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-secondary)" }}>Remove reference</button>
                )}
              </div>
            ))}
            {guarantors.length < 3 && (
              <button type="button" onClick={() => setGuarantors(current => [...current, { name: "", phone: "", relationship: "", consent: false }])}
                style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-primary)", marginRight: "8px" }}>+ Add reference</button>
            )}
            <button disabled={!!verificationBusy} style={{ padding: "10px 16px", border: 0, borderRadius: "8px", background: "var(--cta-primary)", color: "#171717", fontWeight: 700, cursor: "pointer" }}>
              {verificationBusy === "guarantors" ? "Submitting…" : "Submit references"}
            </button>
          </form>

          <form onSubmit={(e) => submitVerificationFile(e, "/api/seller/verification/live-address", "addressProof", "address", "Address evidence submitted for review.")}
            style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "18px" }}>
            <h3 style={{ color: "var(--text-primary)", margin: "0 0 12px" }}>3. Live address verification</h3>
            <label style={{ display: "block", color: "var(--text-secondary)", fontSize: "13px", marginBottom: "6px" }}>Full shop / business address</label>
            <textarea name="address" required minLength={10} maxLength={500} rows={3}
              placeholder="Enter the complete physical address"
              style={{ width: "100%", boxSizing: "border-box", padding: "11px", marginBottom: "12px", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--bg-secondary)", color: "var(--text-primary)" }} />
            <label style={{ display: "block", color: "var(--text-secondary)", fontSize: "13px", marginBottom: "6px" }}>Address proof (PDF, JPEG, PNG or WebP; max 5 MB)</label>
            <input name="addressProof" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
              style={{ display: "block", color: "var(--text-primary)", marginBottom: "14px" }} />
            <button disabled={!!verificationBusy} style={{ padding: "11px 18px", border: 0, borderRadius: "8px", background: "var(--cta-primary)", color: "#171717", fontWeight: 700, cursor: "pointer" }}>
              {verificationBusy === "address" ? "Submitting…" : "Submit address proof"}
            </button>
          </form>

          <form onSubmit={(e) => {
            const files = e.currentTarget.querySelector('input[name="shopPhotos"]').files;
            if (!files.length || files.length > 5) {
              e.preventDefault();
              setMsg("Please select between 1 and 5 shop photos.");
              return;
            }
            submitVerificationFile(e, "/api/seller/verification/shop", "shopPhotos", "shop", "Shop photos submitted for review.");
          }}
            style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "18px" }}>
            <h3 style={{ color: "var(--text-primary)", margin: "0 0 8px" }}>4. Physical shop photos</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 12px" }}>Upload 1–5 genuine photos of your shop or business premises. JPEG, PNG or WebP only; max 5 MB each.</p>
            <input name="shopPhotos" type="file" required multiple accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              style={{ display: "block", color: "var(--text-primary)", marginBottom: "14px" }} />
            <button disabled={!!verificationBusy} style={{ padding: "11px 18px", border: 0, borderRadius: "8px", background: "var(--cta-primary)", color: "#171717", fontWeight: 700, cursor: "pointer" }}>
              {verificationBusy === "shop" ? "Submitting…" : "Submit shop photos"}
            </button>
          </form>

          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
            <h3 style={{ color: "var(--text-primary)", margin: "0 0 7px" }}>NIN and face matching</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>
              This check remains pending until TechMart connects an authorized identity-verification provider. Do not upload NIN documents or facial images here.
            </p>
          </div>
        </div>
      )}

      {tab === "Analytics" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ color: "var(--text-primary)", margin: 0 }}>📊 Seller Analytics</h2>
            <button onClick={fetchEnhanced} disabled={enhancedLoading} style={{ padding: "8px 16px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "12px" }}>
              {enhancedLoading ? "Loading..." : "🔄 Load Full Analytics"}
            </button>
          </div>

          {/* KPI CARDS */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px", marginBottom: "16px" }}>
            {[
              { label: "Total Revenue", value: `₦${(enhanced?.totalRevenue || analytics?.revenue || 0).toLocaleString()}`, color: "var(--text-primary)" },
              { label: "Total Orders", value: enhanced?.totalOrders || analytics?.totalOrders || 0, color: "#3b82f6" },
              { label: "Avg Order Value", value: `₦${(enhanced?.avgOrderValue || 0).toLocaleString()}`, color: "#22c55e" },
              { label: "Repeat Buyers", value: `${enhanced?.repeatRate || 0}%`, color: "#a855f7" },
            ].map((k, i) => (
              <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 4px" }}>{k.label}</p>
                <p style={{ color: k.color, fontSize: "22px", fontWeight: "800", margin: 0 }}>{k.value}</p>
              </div>
            ))}
          </div>

          {enhanced && (<>
            {/* Revenue Forecast */}
            <div style={{ background: "var(--bg-secondary)", border: "1px solid var(--brand-yellow)", borderRadius: "12px", padding: "16px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "13px", margin: "0 0 4px" }}>📈 Revenue Forecast (Next 7 days)</p>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>Based on your last 4 weeks trend</p>
              </div>
              <p style={{ color: "var(--text-primary)", fontWeight: "900", fontSize: "24px", margin: 0 }}>₦{enhanced.forecastNextWeek.toLocaleString()}</p>
            </div>

            {/* Low Stock Alerts */}
            {enhanced.lowStock?.length > 0 && (
              <div style={{ background: "rgba(220,38,38,0.08)", border: "1px solid #dc2626", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                <p style={{ color: "#dc2626", fontWeight: "700", fontSize: "13px", margin: "0 0 10px" }}>⚠️ Low Stock Alert ({enhanced.lowStock.length} products)</p>
                {enhanced.lowStock.map((p, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border-light)" }}>
                    <span style={{ color: "var(--text-primary)", fontSize: "13px" }}>{p.name}</span>
                    <span style={{ color: p.stock === 0 ? "#dc2626" : "#f59e0b", fontWeight: "700", fontSize: "13px" }}>{p.stock === 0 ? "Out of stock" : `${p.stock} left`}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Conversion Funnel */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>🔽 Conversion Funnel</p>
              {[
                { label: "👁 Product Views", value: enhanced.funnel?.views || 0, color: "#3b82f6" },
                { label: "�� Add to Cart", value: enhanced.funnel?.carts || 0, color: "var(--text-primary)" },
                { label: "✅ Purchases", value: enhanced.funnel?.purchases || 0, color: "#22c55e" },
              ].map((s, i) => {
                const max = enhanced.funnel?.views || 1;
                const pct = Math.round((s.value / max) * 100);
                return (
                  <div key={i} style={{ marginBottom: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ color: "var(--text-muted)", fontSize: "12px" }}>{s.label}</span>
                      <span style={{ color: s.color, fontWeight: "700", fontSize: "12px" }}>{s.value.toLocaleString()} ({pct}%)</span>
                    </div>
                    <div style={{ background: "var(--border-color)", borderRadius: "4px", height: "6px" }}>
                      <div style={{ width: `${pct}%`, height: "6px", borderRadius: "4px", background: s.color }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Weekly Revenue Chart */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>📅 Weekly Revenue (Last 7 Weeks)</p>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: "80px" }}>
                {(enhanced.weeklyRevenue || []).map((w, i) => {
                  const max = Math.max(...enhanced.weeklyRevenue.map(x => x.revenue), 1);
                  const h = Math.max((w.revenue / max) * 70, 4);
                  return (
                    <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                      <div style={{ width: "100%", height: `${h}px`, background: i === 6 ? "var(--cta-primary)" : "var(--border-color)", borderRadius: "4px 4px 0 0" }} />
                      <p style={{ color: "var(--text-muted)", fontSize: "9px", margin: 0 }}>{w.week}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Peak Hours */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 4px" }}>⏰ Peak Order Hours</p>
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 12px" }}>Most orders at {enhanced.peakHour}:00</p>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "60px" }}>
                {(enhanced.peakHours || []).map((h, i) => {
                  const max = Math.max(...enhanced.peakHours.map(x => x.orders), 1);
                  const height = Math.max((h.orders / max) * 50, 2);
                  return (
                    <div key={i} style={{ flex: 1, height: `${height}px`, background: i === enhanced.peakHour ? "var(--brand-yellow)" : "var(--border-color)", borderRadius: "2px 2px 0 0", title: `${h.hour}: ${h.orders} orders` }} />
                  );
                })}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "4px" }}>
                <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>12am</span>
                <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>12pm</span>
                <span style={{ color: "var(--text-muted)", fontSize: "10px" }}>11pm</span>
              </div>
            </div>

            {/* Pending Escrow */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "13px", margin: "0 0 2px" }}>🔐 Pending Escrow</p>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>Funds held until buyers confirm delivery</p>
              </div>
              <p style={{ color: "#f59e0b", fontWeight: "900", fontSize: "20px", margin: 0 }}>₦{(enhanced.pendingEscrow || 0).toLocaleString()}</p>
            </div>
          </>)}

          {/* TOP PRODUCTS */}
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
            <h3 style={{ color: "var(--text-primary)", fontSize: "14px", marginBottom: "12px" }}>🏆 Top Products by Revenue</h3>
            {((enhanced?.topProducts || analytics?.topProducts || []).length === 0) ? (
              <p style={{ color: "var(--text-muted)" }}>No sales yet.</p>
            ) : (
              (enhanced?.topProducts || analytics?.topProducts || []).map((p, i) => {
                const list = enhanced?.topProducts || analytics?.topProducts || [];
                const maxRev = list[0]?.revenue || 1;
                const pct = Math.round((p.revenue / maxRev) * 100);
                return (
                  <div key={i} style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <span style={{ color: "var(--text-primary)", fontSize: "13px" }}>{p.name}</span>
                      <span style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "13px" }}>₦{p.revenue.toLocaleString()}</span>
                    </div>
                    <div style={{ background: "var(--border-color)", borderRadius: "4px", height: "6px" }}>
                      <div style={{ background: "var(--cta-primary)", borderRadius: "4px", height: "6px", width: `${pct}%` }} />
                    </div>
                    <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>{p.units} units sold</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* SELLER ORDERS AND ESCROW HISTORY */}
      {tab === "Orders" && (
        <div>
          <h2 style={{ color: "var(--text-primary)", marginTop: 0 }}>My Orders</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>
            Order payments, your product allocations, delivery progress and escrow history.
          </p>

          {orders.length === 0 ? (
            <EmptyState title="No orders yet" description="Orders containing your products will appear here." />
          ) : (
            <div style={{ display: "grid", gap: "14px" }}>
              {orders.map(order => (
                <div key={order._id} style={{
                  background: "var(--bg-card)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "12px",
                  padding: "16px"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                    <div>
                      <strong style={{ color: "var(--text-primary)" }}>
                        Order {order.reference || order._id}
                      </strong>
                      <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "5px 0" }}>
                        {order.createdAt ? new Date(order.createdAt).toLocaleString() : "Date unavailable"}
                      </p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <strong style={{ color: "var(--text-primary)" }}>
                        ₦{Number(order.sellerAmount || 0).toLocaleString()}
                      </strong>
                      <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "5px 0" }}>
                        Your product allocation
                      </p>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", margin: "12px 0" }}>
                    <span style={{ background: "var(--bg-secondary)", color: "var(--text-primary)", padding: "5px 9px", borderRadius: "6px", fontSize: "12px" }}>
                      Order: {order.status}
                    </span>
                    <span style={{ background: "var(--bg-secondary)", color: "var(--text-primary)", padding: "5px 9px", borderRadius: "6px", fontSize: "12px" }}>
                      Payment: {order.paymentMethod || "Awaiting confirmation"}
                    </span>
                    <span style={{ background: "var(--bg-secondary)", color: "var(--text-primary)", padding: "5px 9px", borderRadius: "6px", fontSize: "12px" }}>
                      Escrow: {order.escrowStatus || "none"}
                    </span>
                  </div>

                  <h4 style={{ color: "var(--text-primary)", marginBottom: "8px" }}>Your items</h4>
                  {(order.items || []).map((item, index) => (
                    <div key={item._id || index} style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: "10px",
                      padding: "7px 0",
                      borderBottom: "1px solid var(--border-light)",
                      color: "var(--text-secondary)",
                      fontSize: "13px"
                    }}>
                      <span>{item.name} × {item.quantity || 1}</span>
                      <span>₦{(Number(item.price || 0) * Number(item.quantity || 1)).toLocaleString()}</span>
                    </div>
                  ))}

                  {(order.trackingNumber || order.courierName) && (
                    <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginTop: "10px" }}>
                      {order.courierName && `Courier: ${order.courierName}`}
                      {order.courierName && order.trackingNumber && " · "}
                      {order.trackingNumber && `Tracking: ${order.trackingNumber}`}
                    </p>
                  )}

                  {order.escrowReleasedAt && (
                    <p style={{ color: "#22c55e", fontSize: "13px" }}>
                      Escrow released: {new Date(order.escrowReleasedAt).toLocaleString()}
                    </p>
                  )}

                  <div style={{ marginTop: "14px" }}>
                    <h4 style={{ color: "var(--text-primary)", marginBottom: "8px" }}>Order and escrow history</h4>
                    {(order.escrowEvents || []).length === 0 ? (
                      <p style={{ color: "var(--text-muted)", fontSize: "12px" }}>No history events recorded yet.</p>
                    ) : (
                      <div style={{ borderLeft: "2px solid var(--border-color)", paddingLeft: "12px", display: "grid", gap: "12px" }}>
                        {order.escrowEvents.map((event, index) => (
                          <div key={`${event.type}-${index}`}>
                            <strong style={{ color: "var(--text-primary)", fontSize: "13px" }}>
                              {(event.type || "order_event").replace(/_/g, " ")}
                            </strong>
                            <p style={{ color: "var(--text-secondary)", fontSize: "12px", margin: "4px 0" }}>
                              {event.description}
                            </p>
                            <span style={{ color: "var(--text-muted)", fontSize: "11px" }}>
                              {event.actor || "System"}
                              {" · "}
                              {event.createdAt ? new Date(event.createdAt).toLocaleString() : "Date unavailable"}
                            </span>
                            {event.amount != null && (
                              <p style={{ color: "var(--text-secondary)", fontSize: "12px", margin: "4px 0" }}>
                                Amount: ₦{Number(event.amount).toLocaleString()}
                              </p>
                            )}
                            {event.reference && (
                              <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "4px 0", overflowWrap: "anywhere" }}>
                                Reference: {event.reference}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS */}
      {tab === "Products" && (
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h2 style={{ color: "var(--text-primary)", margin: 0 }}>My Products</h2>
            <button onClick={() => setShowAddProduct(!showAddProduct)} style={{ padding: "10px 20px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>
              {showAddProduct ? "Cancel" : "+ Add Product"}
            </button>
          </div>
          {showAddProduct && (
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "20px" }}>
              <h3 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Add New Product</h3>
              <input placeholder="Product Name *" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} style={inp} />
              <input placeholder="Price (N) *" type="number" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} style={inp} />
              <input placeholder="Stock *" type="number" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} style={inp} />
              <input placeholder="Category" value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value})} style={inp} />
              <textarea placeholder="Description" value={newProduct.description} onChange={e => setNewProduct({...newProduct, description: e.target.value})} style={{ ...inp, height: "80px", resize: "vertical" }} />
              <AIDescriptionGenerator
                onGenerated={(desc) => {
                  setNewProduct(prev => ({...prev, description: desc}));
                  setMsg("✅ AI description applied!");
                }}
              />
              <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", padding: "10px 20px", background: uploading ? "#555" : "linear-gradient(135deg, #3b82f6, #1d4ed8)", color: "#fff", borderRadius: "8px", cursor: uploading ? "not-allowed" : "pointer", marginBottom: "4px", fontWeight: "600", fontSize: "14px" }}>
                {uploading ? "⏳ Uploading..." : "📷 Upload Images"}
                <input type="file" accept=".jpg,.jpeg,.png,.webp" multiple onChange={handleImageUpload} style={{ display: "none" }} disabled={uploading} />
              </label>
              <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "4px 0 12px" }}>Max 5MB per image • JPG, PNG, WebP only</p>
              {images.length > 0 && (
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "8px" }}>
                  {images.map((url, i) => (
                    <div key={i} style={{ position: "relative" }}>
                      <img src={url} alt="" style={{ width: "60px", height: "60px", borderRadius: "6px", objectFit: "cover", border: "1px solid var(--border-color)" }} />
                      <button onClick={() => setImages(images.filter((_, j) => j !== i))} style={{ position: "absolute", top: "-6px", right: "-6px", background: "#dc2626", border: "none", color: "var(--text-primary)", borderRadius: "50%", width: "16px", height: "16px", fontSize: "10px", cursor: "pointer", lineHeight: 1 }}>✕</button>
                    </div>
                  ))}
                </div>
              )}

              {images.length > 0 && (
                <div style={{ background: "rgba(34,197,94,0.10)", border: "1px solid #22c55e", borderRadius: "8px", padding: "10px", marginBottom: "12px" }}>
                  <p style={{ color: "#22c55e", margin: 0, fontSize: "13px", fontWeight: "600" }}>✅ {images.length} image{images.length > 1 ? "s" : ""} ready to upload with product</p>
                </div>
              )}
              {/* VARIANTS */}
              <div style={{ marginBottom: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: 0 }}>🎨 Product Variants</p>
                  <button onClick={addVariant} style={{ padding: "6px 14px", background: "rgba(34,197,94,0.10)", border: "1px solid #22c55e", color: "#22c55e", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "12px" }}>+ Add Variant</button>
                </div>
                <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 10px" }}>Add variants like different colors, sizes, or storage options. Each can have its own price and stock.</p>
                {variants.map((v, i) => (
                  <div key={i} style={{ background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: "10px", padding: "14px", marginBottom: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                      <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "13px", margin: 0 }}>Variant {i + 1}</p>
                      {variants.length > 1 && <button onClick={() => removeVariant(i)} style={{ background: "#dc2626", border: "none", color: "#fff", borderRadius: "6px", padding: "4px 10px", cursor: "pointer", fontSize: "11px" }}>Remove</button>}
                    </div>
                    <input placeholder="Variant name (e.g. 128GB Black)" value={v.name} onChange={e => updateVariant(i, "name", e.target.value)} style={{ ...inp, marginBottom: "8px" }} />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "8px" }}>
                      <input placeholder="Color (e.g. Black)" value={v.color} onChange={e => updateVariant(i, "color", e.target.value)} style={{ ...inp, marginBottom: 0 }} />
                      <input placeholder="Size (e.g. XL)" value={v.size} onChange={e => updateVariant(i, "size", e.target.value)} style={{ ...inp, marginBottom: 0 }} />
                      <input placeholder="Storage (e.g. 128GB)" value={v.storage} onChange={e => updateVariant(i, "storage", e.target.value)} style={{ ...inp, marginBottom: 0 }} />
                      <select value={v.condition} onChange={e => updateVariant(i, "condition", e.target.value)} style={{ ...inp, marginBottom: 0, appearance: "none" }}>
                        <option value="New">New</option>
                        <option value="Used">Used</option>
                        <option value="Refurbished">Refurbished</option>
                      </select>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "8px" }}>
                      <input placeholder="RAM (e.g. 8GB)" value={v.ram} onChange={e => updateVariant(i, "ram", e.target.value)} style={{ ...inp, marginBottom: 0 }} />
                      <input placeholder="Battery (e.g. 4500mAh)" value={v.battery} onChange={e => updateVariant(i, "battery", e.target.value)} style={{ ...inp, marginBottom: 0 }} />
                      <select value={v.grade} onChange={e => updateVariant(i, "grade", e.target.value)} style={{ ...inp, marginBottom: 0, appearance: "none" }}>
                        <option value="">Select grade</option>
                        <option value="A">Grade A</option>
                        <option value="B">Grade B</option>
                        <option value="C">Grade C</option>
                      </select>
                      <input placeholder="What's working? (e.g. screen, camera)" value={v.workingStatus} onChange={e => updateVariant(i, "workingStatus", e.target.value)} style={{ ...inp, marginBottom: 0 }} />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                      <input placeholder="Price (₦) *" type="number" value={v.price} onChange={e => updateVariant(i, "price", e.target.value)} style={{ ...inp, marginBottom: 0 }} />
                      <input placeholder="Stock *" type="number" value={v.stock} onChange={e => updateVariant(i, "stock", e.target.value)} style={{ ...inp, marginBottom: 0 }} />
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={addProduct} style={{ width: "100%", padding: "12px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px" }}>Add Product</button>
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {(data?.products || []).length === 0 ? (
              <EmptyState icon="📦" title="No products yet" subtitle="Add your first product to start selling on TechMart" action="+ Add Product" onAction={() => setShowAddProduct(true)} />
            ) : (data?.products || []).map(p => (
              <div key={p._id} onClick={() => navigate(`/product/${p._id}`)} role="link" tabIndex={0} onKeyDown={e => { if (e.key === "Enter") navigate(`/product/${p._id}`); }} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", display: "flex", gap: "16px", alignItems: "center", cursor: "pointer" }}>
                <img
                  src={p.images?.[0] || "https://placehold.co/60x60?text=No+Image"}
                  alt={p.name || "Product"}
                  onClick={() => navigate(`/product/${p._id}`)}
                  style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "8px", flexShrink: 0, cursor: "pointer" }}
                />
                <div style={{ flex: 1 }}>
                  <p
                    onClick={() => navigate(`/product/${p._id}`)}
                    style={{ color: "var(--text-primary)", fontWeight: "700", margin: "0 0 2px", cursor: "pointer" }}
                  >{p.name}</p>
                  <p style={{ color: "var(--text-primary)", fontWeight: "700", margin: "0 0 2px" }}>N{p.price?.toLocaleString()}</p>
                  <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>Stock: {p.stock} | Rating: {p.rating || 0}</p>
                </div>
                <button onClick={e => { e.stopPropagation(); setPassportFor(p); }} style={{ background: "transparent", color: "var(--text-primary)", border: "1px solid var(--border-color)", borderRadius: "8px", padding: "8px 12px", cursor: "pointer", fontSize: "13px", fontWeight: "600", flexShrink: 0 }}>IMEI / Passport</button>
                <button onClick={e => { e.stopPropagation(); navigate(`/product/${p._id}`); }} style={{ background: "var(--cta-primary)", color: "var(--cta-text)", border: "none", borderRadius: "8px", padding: "8px 12px", cursor: "pointer", fontSize: "13px", fontWeight: "700", flexShrink: 0 }}>View Product</button>
                <button onClick={e => { e.stopPropagation(); deleteProduct(p._id); }} style={{ background: "#dc2626", color: "#fff", border: "none", borderRadius: "8px", padding: "8px 12px", cursor: "pointer", fontSize: "13px", flexShrink: 0 }}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {passportFor && (
        <PassportEditor productId={passportFor._id} productName={passportFor.name} token={token} onClose={() => setPassportFor(null)} />
      )}

      {/* STOREFRONT */}
      {tab === "Storefront" && (
        <div>
          <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Customize Your Storefront</h2>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
            <div style={{ background: storefront.storeColor || "#ffc21a", borderRadius: "12px", padding: "24px", marginBottom: "20px", textAlign: "center" }}>
              {storefront.storeLogo && <img src={storefront.storeLogo} style={{ width: "60px", height: "60px", borderRadius: "50%", objectFit: "cover", marginBottom: "8px" }} />}
              <h2 style={{ color: "#171717", margin: 0 }}>{seller.storeName}</h2>
              <p style={{ color: "rgba(23,23,23,0.78)", fontSize: "14px" }}>{storefront.storeDescription || "Add your store description"}</p>
              {storefront.storeLocation && <p style={{ color: "rgba(23,23,23,0.78)", fontSize: "13px", margin: "8px 0 0" }}>📍 {storefront.storeLocation}</p>}
            </div>
            <input placeholder="Store Logo URL" value={storefront.storeLogo} onChange={e => setStorefront({...storefront, storeLogo: e.target.value})} style={inp} />
            <input placeholder="Store Banner URL" value={storefront.storeBanner} onChange={e => setStorefront({...storefront, storeBanner: e.target.value})} style={inp} />
            <input
              placeholder="Shop location (e.g. Ikeja, Lagos)"
              maxLength={120}
              value={storefront.storeLocation}
              onChange={e => setStorefront({...storefront, storeLocation: e.target.value})}
              style={inp}
            />
            <div style={{ marginBottom: "12px" }}>
              <label style={{ color: "var(--text-secondary)", fontSize: "13px", display: "block", marginBottom: "6px" }}>Store Color</label>
              <input type="color" value={storefront.storeColor} onChange={e => setStorefront({...storefront, storeColor: e.target.value})} style={{ width: "60px", height: "40px", border: "none", borderRadius: "8px", cursor: "pointer" }} />
            </div>
            <textarea placeholder="Store Description" value={storefront.storeDescription} onChange={e => setStorefront({...storefront, storeDescription: e.target.value})} style={{ ...inp, height: "100px", resize: "vertical" }} />
            <button onClick={saveStorefront} style={{ width: "100%", padding: "12px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>Save Storefront</button>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: "12px", textAlign: "center" }}>
              Your store: <a href={`/store/${seller.id}`} style={{ color: "var(--text-primary)" }}>View Storefront</a>
            </p>
          </div>
        </div>
      )}

      {/* PAYOUTS */}
      {/* WALLET TAB */}
      {tab === "Wallet" && (
        <div>
          <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>💰 Seller Wallet</h2>
          {!sellerWallet ? (
            <button onClick={async () => {
              try {
                const res = await axios.get(`${API}/api/seller/wallet`, { headers });
                setSellerWallet(res.data);
                const banksRes = await axios.get(`${API}/api/pay/banks`);
                setBanks(banksRes.data || []);
              } catch { setMsg("Failed to load wallet"); }
            }} style={{ padding: "12px 24px", background: "var(--cta-primary)", color: "var(--text-primary)", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", marginBottom: "16px" }}>
              Load Wallet
            </button>
          ) : (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px", marginBottom: "20px" }}>
                {[
                  { label: "Available Balance", value: `N${(sellerWallet.balance||0).toLocaleString()}`, color: "#22c55e" },
                  { label: "Total Earnings", value: `N${(sellerWallet.totalEarnings||0).toLocaleString()}`, color: "var(--text-primary)" },
                  { label: "Total Withdrawn", value: `N${(sellerWallet.totalWithdrawn||0).toLocaleString()}`, color: "#3b82f6" },
                ].map((k,i) => (
                  <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 4px" }}>{k.label}</p>
                    <p style={{ color: k.color, fontSize: "20px", fontWeight: "800", margin: 0 }}>{k.value}</p>
                  </div>
                ))}
              </div>

              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
                <h3 style={{ color: "var(--text-primary)", marginBottom: "16px", fontSize: "15px" }}>Withdraw to Bank</h3>
                <input
                  type="text"
                  placeholder="Search bank by name..."
                  value={withdrawBankSearch}
                  onChange={e => setWithdrawBankSearch(e.target.value)}
                  style={{ ...inp, marginBottom: "8px" }}
                />
                <select value={withdrawForm.bankCode} onChange={e => {
                  const bank = banks.find(b => b.code === e.target.value);
                  setWithdrawForm({...withdrawForm, bankCode: e.target.value, bankName: bank?.name || "", accountName: ""});
                }} style={{ ...inp, marginBottom: "12px" }}>
                  <option value="">Select Bank</option>
                  {[...banks]
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .filter(b => b.name.toLowerCase().includes(withdrawBankSearch.trim().toLowerCase()))
                    .map(b => <option key={b.code} value={b.code}>{b.name}</option>)}
                </select>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input placeholder="Account Number" value={withdrawForm.accountNumber} onChange={e => setWithdrawForm({...withdrawForm, accountNumber: e.target.value, accountName: ""})} style={{ ...inp, flex: 1 }} maxLength={10} />
                  <button onClick={async () => {
                    if (!withdrawForm.bankCode || withdrawForm.accountNumber.length !== 10) return;
                    setVerifyingAccount(true);
                    try {
                      const res = await axios.post(`${API}/api/pay/verify-account`, { accountNumber: withdrawForm.accountNumber, bankCode: withdrawForm.bankCode }, { headers });
                      setWithdrawForm(prev => ({...prev, accountName: res.data.accountName}));
                    } catch { setMsg("Could not verify account"); }
                    finally { setVerifyingAccount(false); }
                  }} disabled={verifyingAccount || withdrawForm.accountNumber.length !== 10} style={{ padding: "12px 16px", background: "var(--bg-secondary)", color: "var(--text-primary)", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "600", whiteSpace: "nowrap", height: "48px" }}>
                    {verifyingAccount ? "..." : "Verify"}
                  </button>
                </div>
                {withdrawForm.accountName && (
                  <div style={{ background: "rgba(34,197,94,0.10)", border: "1px solid #22c55e", borderRadius: "8px", padding: "10px", marginBottom: "12px" }}>
                    <p style={{ color: "#22c55e", margin: 0, fontSize: "13px" }}>✅ {withdrawForm.accountName}</p>
                  </div>
                )}
                <input placeholder="Amount (min N1,000)" type="number" value={withdrawForm.amount} onChange={e => setWithdrawForm({...withdrawForm, amount: e.target.value})} style={inp} />
                <button onClick={async () => {
                  if (!withdrawForm.accountName) return setMsg("Please verify your account first");
                  if (!withdrawForm.amount || Number(withdrawForm.amount) < 1000) return setMsg("Minimum withdrawal is N1,000");
                  setWithdrawLoading(true);
                  try {
                    const res = await axios.post(`${API}/api/seller/withdraw`, withdrawForm, { headers });
                    setMsg(res.data.message);
                    setSellerWallet(prev => ({...prev, balance: prev.balance - Number(withdrawForm.amount)}));
                    setWithdrawForm({ amount: "", bankCode: "", accountNumber: "", accountName: "", bankName: "" });
                  } catch (err) { setMsg(err.response?.data?.error || "Withdrawal failed"); }
                  finally { setWithdrawLoading(false); }
                }} disabled={withdrawLoading || !withdrawForm.accountName} style={{ width: "100%", padding: "14px", background: withdrawForm.accountName ? "var(--cta-primary)" : "#333", color: "var(--text-primary)", border: "none", borderRadius: "10px", cursor: withdrawForm.accountName ? "pointer" : "not-allowed", fontWeight: "700" }}>
                  {withdrawLoading ? "Processing..." : `Withdraw N${Number(withdrawForm.amount||0).toLocaleString()}`}
                </button>
              </div>

              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                <h3 style={{ color: "var(--text-primary)", marginBottom: "12px", fontSize: "15px" }}>Recent Transactions</h3>
                {(sellerWallet.recentTransactions||[]).map((t,i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border-light)" }}>
                    <div>
                      <p style={{ color: "var(--text-primary)", fontSize: "13px", margin: "0 0 2px" }}>{t.description}</p>
                      <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>{new Date(t.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p style={{ color: t.type==="credit"?"#22c55e":"#f87171", fontWeight: "700", margin: 0 }}>{t.type==="credit"?"+":"-"}N{t.amount?.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "Payouts" && (
        <div>
          <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>💸 Payouts</h2>

          {/* Bank Details Section */}
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "20px" }}>
            <h3 style={{ color: "var(--text-primary)", marginBottom: "4px", fontSize: "16px" }}>🏦 Payout Bank Account</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>This account receives your automatic weekly payouts every Friday.</p>
            {bankDetails?.accountName ? (
              <div style={{ background: "rgba(34,197,94,0.10)", border: "1px solid #22c55e33", borderRadius: "10px", padding: "16px", marginBottom: "16px" }}>
                <p style={{ color: "#22c55e", fontWeight: "700", margin: "0 0 4px", fontSize: "15px" }}>✅ {bankDetails.accountName}</p>
                <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: "0 0 2px" }}>{bankDetails.bankName}</p>
                <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>**** **** {bankDetails.accountNumber?.slice(-4)}</p>
              </div>
            ) : (
              <div style={{ background: "rgba(245,158,11,0.10)", border: "1px solid #f59e0b33", borderRadius: "10px", padding: "12px", marginBottom: "16px" }}>
                <p style={{ color: "#f59e0b", fontSize: "13px", margin: 0 }}>⚠️ No bank account saved. Add one below to receive automatic payouts.</p>
              </div>
            )}
            <input
              type="text"
              placeholder="Search bank by name..."
              value={bankFormSearch}
              onChange={e => setBankFormSearch(e.target.value)}
              style={{ ...inp, marginBottom: "8px" }}
            />
            <select value={bankForm.bankCode} onChange={e => {
              const bank = banks.find(b => b.code === e.target.value);
              setBankForm({ ...bankForm, bankCode: e.target.value, bankName: bank?.name || "", accountName: "", accountNumber: "" });
            }} style={{ ...inp, marginBottom: "10px" }}>
              <option value="">Select Bank</option>
              {[...banks]
                .sort((a, b) => a.name.localeCompare(b.name))
                .filter(b => b.name.toLowerCase().includes(bankFormSearch.trim().toLowerCase()))
                .map(b => <option key={b.code} value={b.code}>{b.name}</option>)}
            </select>

            <div style={{ display: "flex", gap: "8px", marginBottom: "10px" }}>
              <input
                placeholder="Account Number (10 digits)"
                value={bankForm.accountNumber}
                maxLength={10}
                onChange={e => setBankForm({
                  ...bankForm,
                  accountNumber: e.target.value.replace(/\D/g, ""),
                  accountName: ""
                })}
                style={{ ...inp, marginBottom: 0, flex: 1 }}
              />
            </div>

            {bankMsg && (
              <p style={{
                color: bankMsg.startsWith("✅") ? "#22c55e" : "#ef4444",
                fontSize: "13px",
                margin: "0 0 10px"
              }}>{bankMsg}</p>
            )}

            <button
              onClick={async () => {
                if (!bankForm.bankCode || bankForm.accountNumber.length !== 10) {
                  return setBankMsg("Select a bank and enter a valid 10-digit account number");
                }

                setBankSaving(true);
                setBankMsg("");

                try {
                  const res = await axios.post(
                    `${API}/api/seller/bank-details`,
                    {
                      bankCode: bankForm.bankCode,
                      bankName: bankForm.bankName,
                      accountNumber: bankForm.accountNumber
                    },
                    { headers }
                  );

                  setBankDetails(res.data.bank);
                  setBankMsg("✅ Verified and saved: " + res.data.bank.accountName);
                  setBankForm({
                    bankCode: "",
                    bankName: "",
                    accountNumber: "",
                    accountName: ""
                  });
                } catch (e) {
                  setBankMsg(e.response?.data?.error || "Bank verification and saving failed");
                } finally {
                  setBankSaving(false);
                }
              }}
              disabled={bankSaving || !bankForm.bankCode || bankForm.accountNumber.length !== 10}
              style={{
                width: "100%",
                padding: "12px",
                background: !bankSaving && bankForm.bankCode && bankForm.accountNumber.length === 10
                  ? "linear-gradient(135deg,#22c55e,#16a34a)"
                  : "#333",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                cursor: "pointer",
                fontWeight: "700"
              }}
            >
              {bankSaving ? "Verifying & Saving..." : "🏦 Verify & Save Bank Account"}
            </button>
          </div>

          {/* Payout Request Section */}
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "20px" }}>
            <h3 style={{ color: "var(--text-primary)", marginBottom: "4px", fontSize: "16px" }}>Request Manual Payout</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "12px" }}>Available: ₦{(analytics?.netRevenue || 0).toLocaleString()} · Auto-payout runs every Friday</p>
            <input placeholder="Amount (₦)" type="number" value={newPayout.amount} onChange={e => setNewPayout({...newPayout, amount: e.target.value})} style={inp} />
            {bankDetails?.accountName ? (
              <div style={{ background: "var(--bg-secondary)", borderRadius: "10px", padding: "12px 16px", marginBottom: "10px" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 2px" }}>Paying to saved account:</p>
                <p style={{ color: "var(--text-primary)", fontWeight: "600", fontSize: "14px", margin: 0 }}>{bankDetails.accountName} · {bankDetails.bankName}</p>
              </div>
            ) : (
              <div style={{ background: "rgba(245,158,11,0.10)", border: "1px solid #f59e0b33", borderRadius: "10px", padding: "12px", marginBottom: "10px" }}>
                <p style={{ color: "#f59e0b", fontSize: "13px", margin: 0 }}>⚠️ Save a bank account above before requesting a payout</p>
              </div>
            )}
            <button onClick={async () => {
              if (!bankDetails?.accountName) return setMsg("Please save a bank account first");
              if (!newPayout.amount) return setMsg("Enter an amount");
              try {
                const payload = { amount: newPayout.amount, bankName: bankDetails.bankName, accountNumber: bankDetails.accountNumber, accountName: bankDetails.accountName };
                const res = await axios.post(`${API}/api/seller/payouts`, payload, { headers });
                setPayouts([res.data.data, ...payouts]);
                setNewPayout({ amount: "", bankName: "", accountNumber: "", accountName: "" });
                setMsg("✅ Payout request submitted!");
              } catch (err) { setMsg(err.response?.data?.error || "Failed to request payout"); }
            }} disabled={!bankDetails?.accountName} style={{ width: "100%", padding: "12px", background: bankDetails?.accountName ? "var(--cta-primary)" : "#333", color: "#171717", border: "none", borderRadius: "10px", cursor: bankDetails?.accountName ? "pointer" : "not-allowed", fontWeight: "700" }}>
              Request Payout
            </button>
            {msg && <p style={{ color: msg.startsWith("✅") ? "#22c55e" : "#ef4444", fontSize: "13px", marginTop: "10px" }}>{msg}</p>}
          </div>

          {/* Payout History */}
          <h3 style={{ color: "var(--text-primary)", marginBottom: "12px", fontSize: "15px" }}>Payout History</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {payouts.length === 0 ? <EmptyState icon="��" title="No payout requests" subtitle="Request a payout from your seller wallet" /> : payouts.map(p => (
              <div key={p._id} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <p style={{ color: "var(--text-primary)", fontWeight: "700", margin: "0 0 4px" }}>₦{p.amount.toLocaleString()}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: "0 0 2px" }}>{p.bankName} — {p.accountNumber}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>{new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span style={{ padding: "4px 12px", borderRadius: "999px", fontSize: "12px", fontWeight: "700", background: p.status === "paid" ? "#0a2a1a" : p.status === "rejected" ? "#2a1010" : "#1a1a0a", color: p.status === "paid" ? "#22c55e" : p.status === "rejected" ? "#f87171" : "#fbbf24" }}>{p.status.toUpperCase()}</span>
                </div>
                {p.note && <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginTop: "8px" }}>Note: {p.note}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DISPUTES */}
      {tab === "Disputes" && (
        <div>
          <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Customer Disputes</h2>
          {selectedDispute ? (
            <div>
              <button onClick={() => setSelectedDispute(null)} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", color: "var(--text-primary)", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", marginBottom: "16px" }}>← Back</button>
              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                <h3 style={{ color: "var(--text-primary)", margin: "0 0 8px" }}>{selectedDispute.subject}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>From: {selectedDispute.customerEmail}</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
                {selectedDispute.messages.map((m, i) => (
                  <div key={i} style={{ alignSelf: m.senderType === "seller" ? "flex-end" : "flex-start", background: m.senderType === "seller" ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", border: `1px solid ${m.senderType === "seller" ? "var(--brand-yellow)" : "#333"}`, borderRadius: "10px", padding: "12px", maxWidth: "80%" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 4px" }}>{m.sender}</p>
                    <p style={{ color: "var(--text-primary)", fontSize: "14px", margin: 0 }}>{m.message}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <input value={disputeReply} onChange={e => setDisputeReply(e.target.value)} placeholder="Type your response..." style={{ ...inp, marginBottom: 0, flex: 1 }} />
                <button onClick={replyDispute} style={{ padding: "12px 20px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>Send</button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {disputes.length === 0 ? <EmptyState icon="🤝" title="No disputes" subtitle="Any buyer disputes will appear here" /> : disputes.map(d => (
                <div key={d._id} onClick={() => setSelectedDispute(d)} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", cursor: "pointer" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <p style={{ color: "var(--text-primary)", fontWeight: "700", margin: "0 0 4px" }}>{d.subject}</p>
                    <span style={{ padding: "2px 8px", borderRadius: "999px", fontSize: "11px", fontWeight: "700", background: d.status === "resolved" ? "rgba(34,197,94,0.10)" : "rgba(245,158,11,0.10)", color: d.status === "resolved" ? "#22c55e" : "#fbbf24" }}>{d.status}</span>
                  </div>
                  <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>{d.customerEmail} — {new Date(d.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MESSAGES */}
      {tab === "Promote" && (
        <div>
          <h2 style={{ color: "var(--text-primary)", marginBottom: "4px" }}>📢 Promote Products</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>Sponsored products appear first in AI search results — ₦2,000/week per product</p>

          {/* How it works */}
          <div style={{ background: "var(--bg-secondary)", border: "1px solid var(--brand-yellow)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
            <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 10px" }}>How Sponsored Listings Work</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {["🔍 Your product appears at the TOP of AI search results", "📢 Marked with a 'Sponsored' badge for visibility", "⏱ Runs for exactly 7 days from activation", "💰 ₦2,000 deducted from your seller wallet"].map((tip, i) => (
                <p key={i} style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>{tip}</p>
              ))}
            </div>
          </div>

          {/* Sponsor a product */}
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
            <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>Select a Product to Sponsor</p>
            {(data?.products || []).length === 0 ? (
              <p style={{ color: "var(--text-muted)" }}>No products to sponsor yet</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {(data?.products || []).map((p, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "var(--bg-secondary)", borderRadius: "8px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      {p.images?.[0] && <img src={p.images[0]} alt="" style={{ width: "36px", height: "36px", borderRadius: "6px", objectFit: "cover" }} />}
                      <div>
                        <p style={{ color: "var(--text-primary)", fontWeight: "600", fontSize: "13px", margin: "0 0 2px" }}>{p.name}</p>
                        <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>₦{(p.price || 0).toLocaleString()} • {p.stock || 0} in stock</p>
                      </div>
                    </div>
                    <button onClick={async () => {
                      setSponsoredLoading(true);
                      try {
                        const res = await axios.post(`${API}/api/sponsored/create`, { productId: p._id }, { headers });
                        setMsg(`✅ ${p.name} is now sponsored for 7 days!`);
                        const sRes = await axios.get(`${API}/api/sponsored/mine`, { headers });
                        setSponsored(sRes.data || []);
                      } catch (err) { setMsg(err.response?.data?.error || "Failed to sponsor"); }
                      finally { setSponsoredLoading(false); }
                    }} disabled={sponsoredLoading} style={{ padding: "8px 14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "12px", flexShrink: 0 }}>
                      📢 Sponsor — ₦2,000
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* My Sponsored Listings */}
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: 0 }}>My Sponsored Listings</p>
              <button onClick={async () => {
                const res = await axios.get(`${API}/api/sponsored/mine`, { headers });
                setSponsored(res.data || []);
              }} style={{ padding: "6px 12px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}>🔄 Load</button>
            </div>
            {sponsored.length === 0 ? <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "16px 0" }}>No active sponsored listings</p> :
              sponsored.map((s, i) => {
                const daysLeft = Math.ceil((new Date(s.expiresAt) - new Date()) / (1000*60*60*24));
                return (
                  <div key={i} style={{ background: "var(--bg-secondary)", border: `1px solid ${s.status === "active" ? "var(--brand-yellow)" : "#333"}`, borderRadius: "10px", padding: "14px", marginBottom: "8px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "13px", margin: 0 }}>{s.productName}</p>
                      <span style={{ background: s.status === "active" ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: s.status === "active" ? "#765000" : "var(--text-secondary)", padding: "2px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700" }}>{s.status === "active" ? `${daysLeft}d left` : "EXPIRED"}</span>
                    </div>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>Expires: {new Date(s.expiresAt).toLocaleDateString("en-NG")}</p>
                  </div>
                );
              })
            }
          </div>
        </div>
      )}

      {tab === "Messages" && (
        <div>
          <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Customer Messages</h2>
          {selectedThread ? (
            <div>
              <button onClick={() => setSelectedThread(null)} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", color: "var(--text-primary)", padding: "8px 16px", borderRadius: "8px", cursor: "pointer", marginBottom: "16px" }}>← Back</button>
              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                <p style={{ color: "var(--text-primary)", fontWeight: "700", margin: "0 0 4px" }}>{selectedThread.productName}</p>
                <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>From: {selectedThread.customerName} ({selectedThread.customerEmail})</p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "16px" }}>
                {selectedThread.messages.map((m, i) => (
                  <div key={i} style={{ alignSelf: m.senderType === "seller" ? "flex-end" : "flex-start", background: m.senderType === "seller" ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", border: `1px solid ${m.senderType === "seller" ? "var(--brand-yellow)" : "#333"}`, borderRadius: "10px", padding: "12px", maxWidth: "80%" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 4px" }}>{m.sender}</p>
                    <p style={{ color: "var(--text-primary)", fontSize: "14px", margin: 0 }}>{m.message}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <input value={msgReply} onChange={e => setMsgReply(e.target.value)} placeholder="Type your reply..." style={{ ...inp, marginBottom: 0, flex: 1 }} />
                <button onClick={replyMessage} style={{ padding: "12px 20px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>Send</button>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {messages.length === 0 ? <EmptyState icon="💬" title="No messages yet" subtitle="Messages from buyers will appear here" /> : messages.map(t => (
                <div key={t._id} onClick={() => setSelectedThread(t)} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", cursor: "pointer" }}>
                  <p style={{ color: "var(--text-primary)", fontWeight: "700", margin: "0 0 4px" }}>{t.productName}</p>
                  <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: "0 0 2px" }}>{t.customerName} — {t.messages.length} message(s)</p>
                  <p style={{ color: "var(--text-secondary)", fontSize: "13px", margin: 0 }}>{t.messages[t.messages.length-1]?.message?.substring(0, 60)}...</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <style>{`
        .seller-mobile-nav {
          display: none;
        }
        @media (max-width: 768px) {
          .seller-dashboard-shell {
            padding-bottom: 104px !important;
          }
          .seller-mobile-nav {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 10000;
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 2px;
            padding: 8px 6px calc(8px + env(safe-area-inset-bottom));
            background: var(--bg-card);
            border-top: 1px solid var(--border-color);
          }
          .seller-mobile-nav button {
            min-width: 0;
            border: 0;
            border-radius: 9px;
            padding: 7px 2px;
            background: transparent;
            color: var(--text-muted);
            font-size: 11px;
            font-weight: 600;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            cursor: pointer;
          }
          .seller-mobile-nav button.active {
            color: var(--text-primary);
            background: var(--bg-secondary);
          }
          .seller-mobile-nav button.add-product {
            color: #171717;
            background: var(--cta-primary);
          }
          .seller-mobile-nav button span:first-child {
            font-size: 19px;
            line-height: 1.2;
          }
        }
      `}</style>

      <nav className="seller-mobile-nav" aria-label="Seller dashboard navigation">
        <button className={tab === "Overview" ? "active" : ""} aria-current={tab === "Overview" ? "page" : undefined} onClick={() => { setTab("Overview"); setShowAddProduct(false); }}>
          <span>⌂</span><span>Overview</span>
        </button>
        <button className={tab === "Orders" ? "active" : ""} aria-current={tab === "Orders" ? "page" : undefined} onClick={() => { setTab("Orders"); setShowAddProduct(false); }}>
          <span>▤</span><span>Orders</span>
        </button>
        <button className="add-product" aria-label="Add product" onClick={() => { setTab("Products"); setShowAddProduct(true); }}>
          <span>＋</span><span>Add</span>
        </button>
        <button className={tab === "Products" && !showAddProduct ? "active" : ""} aria-current={tab === "Products" && !showAddProduct ? "page" : undefined} onClick={() => { setTab("Products"); setShowAddProduct(false); }}>
          <span>▦</span><span>Products</span>
        </button>
        <button className={tab === "Wallet" ? "active" : ""} aria-current={tab === "Wallet" ? "page" : undefined} onClick={() => { setTab("Wallet"); setShowAddProduct(false); }}>
          <span>₦</span><span>Wallet</span>
        </button>
        <button className={tab === "Verification" ? "active" : ""} aria-current={tab === "Verification" ? "page" : undefined} onClick={() => { setTab("Verification"); setShowAddProduct(false); }}>
          <span>✓</span><span>Verify</span>
        </button>
      </nav>
    </div>
  );
}
