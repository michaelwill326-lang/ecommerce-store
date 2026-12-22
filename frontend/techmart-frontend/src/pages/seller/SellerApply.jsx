import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
const API = import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com";

export default function SellerApply() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", storeName: "", storeDescription: "", sellerType: "individual", businessLegalName: "", cacRegistrationNumber: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async () => {
    setError(""); setSuccess("");
    if (!form.name || !form.email || !form.password || !form.storeName) {
      setError("Please fill all required fields"); return;
    }

    if (form.sellerType === "business" && (!form.businessLegalName.trim() || !form.cacRegistrationNumber.trim())) {
      setError("Registered businesses must provide their legal business name and CAC registration number.");
      return;
    }

    const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*]).{8,}$/;

    if (!pwdRegex.test(form.password)) {
      setError("Password must contain uppercase, lowercase, number, symbol and be 8+ characters.");
      return;
    }
    try {
      setLoading(true);
      await axios.post(`${API}/api/seller/apply`, form);
      setSuccess("Application submitted! We will review and get back to you within 24 hours.");
      setForm({ name: "", email: "", password: "", phone: "", storeName: "", storeDescription: "", sellerType: "individual", businessLegalName: "", cacRegistrationNumber: "" });
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit application");
    } finally { setLoading(false); }
  };

  const inp = { width: "100%", padding: "12px 16px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: "10px", color: "var(--text-primary)", fontSize: "15px", outline: "none", boxSizing: "border-box", marginBottom: "12px" };
  const getPasswordStrength = () => {
    if (!form.password) return null;

    const hasLower = /[a-z]/.test(form.password);
    const hasUpper = /[A-Z]/.test(form.password);
    const hasNum = /[0-9]/.test(form.password);
    const hasSym = /[!@#$%^&*]/.test(form.password);

    const score = [hasLower, hasUpper, hasNum, hasSym, form.password.length >= 8].filter(Boolean).length;

    if (score <= 2) return { label: "Weak", color: "#dc2626", width: "33%" };
    if (score <= 4) return { label: "Medium", color: "#f97316", width: "66%" };
    return { label: "Strong", color: "#34d399", width: "100%" };
  };

  const strength = getPasswordStrength();


  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 24px 80px" }}>
      <div style={{ width: "100%", maxWidth: "500px" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <h1 style={{ color: "#f97316", fontSize: "28px", fontWeight: "900", margin: 0 }}>TechMart</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "14px", marginTop: "4px" }}>Seller Portal</p>
        </div>
        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "32px" }}>
          <h2 style={{ color: "var(--text-primary)", fontSize: "22px", fontWeight: "800", marginBottom: "8px" }}>Apply to Sell</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "24px" }}>Fill the form below. We review all applications within 24 hours.</p>
          {error && <div style={{ background: "rgba(220,38,38,0.08)", border: "1px solid #dc2626", color: "#b91c1c", padding: "12px 16px", borderRadius: "10px", fontSize: "14px", marginBottom: "16px" }}>{error}</div>}
          {success && <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid #4f46e5", color: "#4338ca", padding: "12px 16px", borderRadius: "10px", fontSize: "14px", marginBottom: "16px" }}>{success}</div>}
          <input placeholder="Full Name *" value={form.name} onChange={e => setForm({...form, name: e.target.value})} style={inp} />
          <input placeholder="Email Address *" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} style={inp} />
          <input placeholder="Password *" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} style={inp} />

          {strength && (
            <div style={{ marginTop: "-6px", marginBottom: "12px" }}>
              <div style={{
                height: "6px",
                background: "var(--bg-secondary)",
                borderRadius: "10px",
                overflow: "hidden"
              }}>
                <div style={{
                  width: strength.width,
                  height: "100%",
                  background: strength.color
                }} />
              </div>
              <p style={{
                color: strength.color,
                fontSize: "13px",
                marginTop: "6px"
              }}>
                Password strength: {strength.label}
              </p>
            </div>
          )}
          <input placeholder="Phone Number" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} style={inp} />

          <label style={{ display: "block", color: "var(--text-muted)", fontSize: "13px", marginBottom: "6px" }}>Seller Type *</label>
          <select
            value={form.sellerType}
            onChange={e => setForm({...form, sellerType: e.target.value, businessLegalName: "", cacRegistrationNumber: ""})}
            style={inp}
          >
            <option value="individual">Individual Seller</option>
            <option value="business">Registered Business</option>
          </select>

          {form.sellerType === "business" && (
            <>
              <input
                placeholder="Registered Legal Business Name *"
                value={form.businessLegalName}
                onChange={e => setForm({...form, businessLegalName: e.target.value})}
                style={inp}
              />
              <input
                placeholder="CAC Registration Number *"
                value={form.cacRegistrationNumber}
                onChange={e => setForm({...form, cacRegistrationNumber: e.target.value})}
                style={inp}
              />
              <p style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "-6px", marginBottom: "12px" }}>
                Your CAC details will be reviewed as part of business verification.
              </p>
            </>
          )}

          <input placeholder="Store Name *" value={form.storeName} onChange={e => setForm({...form, storeName: e.target.value})} style={inp} />
          <textarea placeholder="Tell us about your store and what you sell..." value={form.storeDescription} onChange={e => setForm({...form, storeDescription: e.target.value})} style={{ ...inp, height: "100px", resize: "vertical" }} />
          <button onClick={handleSubmit} disabled={loading} style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg, #f97316, #dc2626)", color: "#fff", border: "none", borderRadius: "12px", fontSize: "16px", fontWeight: "700", cursor: "pointer", opacity: loading ? 0.7 : 1 }}>
            {loading ? "Submitting..." : "Submit Application"}
          </button>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", textAlign: "center", marginTop: "16px" }}>
            Already approved? <Link to="/seller/login" style={{ color: "#f97316" }}>Login here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
