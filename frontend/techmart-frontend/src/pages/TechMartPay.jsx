import { useState, useEffect } from "react";
import EmptyState from "../components/EmptyState";
import { TransactionSkeleton, SkeletonBlock } from "../components/Skeleton";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useLocation } from "react-router-dom";
import { BeneficiariesTab, RecurringTab, QRTab, AjoTab, CashbackTab } from "../components/PayTabs";
import { useToast } from "../App";

const API = import.meta.env.VITE_API_URL || "https://techmart-backend-ecbi.onrender.com";

export default function TechMartPay() {
  const navigate = useNavigate();
  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user") || "null");
  const headers = { Authorization: `Bearer ${token}` };
  const location = useLocation();
  const [tab, setTab] = useState("Dashboard");
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [showQr, setShowQr] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: "", type: "" });
  const toast = useToast();
  const [banks, setBanks] = useState([]);
  const [bankSearch, setBankSearch] = useState("");

  // Send money state
  const [sendForm, setSendForm] = useState({ recipientEmail: "", amount: "", note: "" });
  const [sendLoading, setSendLoading] = useState(false);

  // Withdraw state
  const [withdrawForm, setWithdrawForm] = useState({ amount: "", bankCode: "", accountNumber: "", accountName: "" });
  const [withdrawLoading, setWithdrawLoading] = useState(false);
  const [withdrawRequestKey, setWithdrawRequestKey] = useState("");
  const [verifyingAccount, setVerifyingAccount] = useState(false);
  const [withdrawalPending, setWithdrawalPending] = useState(false);
  const [withdrawalReference, setWithdrawalReference] = useState("");
  const [bvnInput, setBvnInput] = useState("");
  const [bvnLoading, setBvnLoading] = useState(false);
  const [bvnVerified, setBvnVerified] = useState(false);
  const [insights, setInsights] = useState(null);
  const [vaults, setVaults] = useState([]);
  const [giftCards, setGiftCards] = useState([]);
  const [giftCardLoading, setGiftCardLoading] = useState(false);
  const [redeemCode, setRedeemCode] = useState("");
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [payLinks, setPayLinks] = useState([]);
  const [payLinkForm, setPayLinkForm] = useState({ amount: "", description: "" });
  const [payLinkLoading, setPayLinkLoading] = useState(false);
  const [newLink, setNewLink] = useState(null);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [vaultForm, setVaultForm] = useState({ amount: "", lockDays: 30 });
  const [loyalty, setLoyalty] = useState(null);
  const [loyaltyLoading, setLoyaltyLoading] = useState(false);

  const [insightsLoading, setInsightsLoading] = useState(false);
  const [budget, setBudgetInput] = useState("");
  const [budgetSaving, setBudgetSaving] = useState(false);
  const [ninVerified, setNinVerified] = useState(false);
  const [ninInput, setNinInput] = useState("");
  const [ninLoading, setNinLoading] = useState(false);
  const [kycMethod, setKycMethod] = useState("bvn");

  // Airtime state
  const [airtimeForm, setAirtimeForm] = useState({ phone: "", amount: "", network: "" });
  const [airtimeLoading, setAirtimeLoading] = useState(false);
  // Data bundle state
  const [dataForm, setDataForm] = useState({ phone: "", network: "", planId: "", planName: "", amount: "" });
  const [dataPlans, setDataPlans] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataPlansLoading, setDataPlansLoading] = useState(false);
  // Electricity state
  const [elecForm, setElecForm] = useState({ meterNumber: "", disco: "", meterType: "prepaid", amount: "", customerName: "" });
  const [elecLoading, setElecLoading] = useState(false);
  const [elecVerified, setElecVerified] = useState(false);
  const [elecVerifying, setElecVerifying] = useState(false);
  // Cable TV state
  const [ctvForm, setCtvForm] = useState({ smartcardNumber: "", provider: "", planId: "", planName: "", amount: "", customerName: "" });
  const [ctvPlans, setCtvPlans] = useState([]);
  const [ctvLoading, setCtvLoading] = useState(false);
  const [ctvPlansLoading, setCtvPlansLoading] = useState(false);
  const [ctvVerified, setCtvVerified] = useState(false);
  const [ctvVerifying, setCtvVerifying] = useState(false);
  // PIN state
  const [pinModal, setPinModal] = useState({ open: false, onSuccess: null });
  const [pinInput, setPinInput] = useState("");
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState("");
  const [showSetPin, setShowSetPin] = useState(false);
  const [newPin, setNewPin] = useState("");
  const [confirmNewPin, setConfirmNewPin] = useState("");
  const [showNewPinEye, setShowNewPinEye] = useState(false);
  const [showConfirmNewPinEye, setShowConfirmNewPinEye] = useState(false);
  const [showPinInputEye, setShowPinInputEye] = useState(false);


  const [pinSet, setPinSet] = useState(false);

  const [showChangePin, setShowChangePin] = useState(false);
  const [oldPin, setOldPin] = useState("");
  const [changePin, setChangePin] = useState("");
  const [changeLoading, setChangeLoading] = useState(false);
  const [confirmChangePin, setConfirmChangePin] = useState("");
  const [showOldPin, setShowOldPin] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);

  const [showForgotPin, setShowForgotPin] = useState(false);


  const [resetOtp, setResetOtp] = useState("");
  const [resetPin, setResetPin] = useState("");
  const [confirmResetPin, setConfirmResetPin] = useState("");
  const [showResetPinEye, setShowResetPinEye] = useState(false);
  const [showConfirmResetPinEye, setShowConfirmResetPinEye] = useState(false);
  const [showBalance, setShowBalance] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
const [otpTimer, setOtpTimer] = useState(600);
  // Betting state
  const [betForm, setBetForm] = useState({ platform: "", bettingId: "", amount: "" });
  const [betLoading, setBetLoading] = useState(false);

  // Virtual account state
  const [fundLoading, setFundLoading] = useState(false);
  const [fundAmount, setFundAmount] = useState("");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchDashboard();
    fetchBanks();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const sendTo = params.get("sendTo");
    if (sendTo) {
      setTab("Send Money");
      setSendForm(prev => ({ ...prev, recipientEmail: sendTo }));
    }
  }, [location.search]);

  const generateQr = async (userId) => {
    try {
      const url = `${window.location.origin}/pay/user/${userId}`;
      const dataUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`;
      setQrDataUrl(dataUrl);
    } catch (err) {
      console.error("QR generation failed:", err);
    }
  };

  const fetchDashboard = async () => {
    try {
      const res = await axios.get(`${API}/api/pay/dashboard`, { headers });
      setDashboard(res.data);
      setBvnVerified(res.data.bvnVerified || false);
      setNinVerified(res.data.ninVerified || false);
      if (user?.id) generateQr(user.id);

      // Always trust the backend
      const pinIsSet = Boolean(res.data.walletPinSet);
      setPinSet(pinIsSet);
      if (!pinIsSet) setShowSetPin(true);
    } catch (err) {
      if (err.response?.status === 401) navigate("/login");
    } finally { setLoading(false); }
  };

  const purchaseGiftCard = async (amount) => {
    setGiftCardLoading(true);
    try {
      const res = await axios.post(`${API}/api/giftcard/purchase`, { amount }, { headers });
      setMsg({ text: res.data.message, type: "success" });
      fetchMyGiftCards();
      fetchDashboard();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Failed to purchase", type: "error" }); }
    finally { setGiftCardLoading(false); }
  };

  const redeemGiftCard = async () => {
    if (!redeemCode.trim()) return setMsg({ text: "Enter a gift card code", type: "error" });
    setRedeemLoading(true);
    try {
      const res = await axios.post(`${API}/api/giftcard/redeem`, { code: redeemCode }, { headers });
      setMsg({ text: res.data.message, type: "success" });
      setRedeemCode("");
      fetchDashboard();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Failed to redeem", type: "error" }); }
    finally { setRedeemLoading(false); }
  };

  const fetchMyGiftCards = async () => {
    try {
      const res = await axios.get(`${API}/api/giftcard/mine`, { headers });
      setGiftCards(res.data || []);
    } catch {}
  };

  const createPayLink = async () => {
    if (!payLinkForm.amount || Number(payLinkForm.amount) < 100) return setMsg({ text: "Minimum ₦100", type: "error" });
    setPayLinkLoading(true);
    try {
      const res = await axios.post(`${API}/api/paylink/create`, payLinkForm, { headers });
      setNewLink(res.data);
      setMsg({ text: "Payment link created!", type: "success" });
      fetchMyPayLinks();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Failed to create link", type: "error" }); }
    finally { setPayLinkLoading(false); }
  };

  const fetchMyPayLinks = async () => {
    try {
      const res = await axios.get(`${API}/api/paylink/mine/all`, { headers });
      setPayLinks(res.data || []);
    } catch {}
  };

  const fetchVaults = async () => {
    setVaultLoading(true);
    try {
      const res = await axios.get(`${API}/api/pay/vault`, { headers });
      setVaults(res.data || []);
    } catch { setMsg({ text: "Failed to load vaults", type: "error" }); }
    finally { setVaultLoading(false); }
  };

  const lockVault = async (pin) => {
    const depositAmount = Number(vaultForm.amount);
    const lockDays = Number(vaultForm.lockDays);

    if (!Number.isSafeInteger(depositAmount) || depositAmount < 1000) {
      return setMsg({ text: "Minimum savings is ₦1,000", type: "error" });
    }

    const userId = String(user?._id || user?.id || "account");
    const fingerprint = `${depositAmount}:${lockDays}`;
    const storageKey = `techmart:vault-deposit:${userId}:${fingerprint}`;

    setVaultLoading(true);
    try {
      let idempotencyKey = sessionStorage.getItem(storageKey);
      if (!idempotencyKey) {
        idempotencyKey = window.crypto?.randomUUID?.() ||
          `vault-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem(storageKey, idempotencyKey);
      }

      const res = await axios.post(
        `${API}/api/pay/vault/lock`,
        { ...vaultForm, amount: depositAmount, lockDays, pin },
        {
          headers: {
            ...headers,
            "Idempotency-Key": idempotencyKey
          }
        }
      );

      sessionStorage.removeItem(storageKey);
      setMsg({ text: res.data.message, type: "success" });
      setVaultForm({ amount: "", lockDays: 30 });
      fetchVaults();
      fetchDashboard();
    } catch (err) {
      const status = err.response?.status;
      if (status >= 400 && status < 500 && status !== 409) {
        sessionStorage.removeItem(storageKey);
      }
      setMsg({
        text: err.response?.data?.error || "The deposit result could not be confirmed. Retry the same amount and lock period to safely check the result.",
        type: "error"
      });
    } finally {
      setVaultLoading(false);
    }
  };

  const withdrawVault = async (vaultId) => {
    try {
      const res = await axios.post(`${API}/api/pay/vault/${vaultId}/withdraw`, {}, { headers });
      setMsg({ text: res.data.message, type: "success" });
      fetchVaults();
      fetchDashboard();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Cannot withdraw yet", type: "error" }); }
  };

  const fetchLoyalty = async () => {
    setLoyaltyLoading(true);
    try {
      const res = await axios.get(`${API}/api/pay/loyalty`, { headers });
      setLoyalty(res.data);
    } catch { setMsg({ text: "Failed to load loyalty points", type: "error" }); }
    finally { setLoyaltyLoading(false); }
  };

  const redeemPoints = async () => {
    setRedeemLoading(true);
    try {
      const res = await axios.post(`${API}/api/pay/loyalty/redeem`, {}, { headers });
      setMsg({ text: res.data.message, type: "success" });
      fetchLoyalty();
      fetchDashboard();
    } catch (err) { setMsg({ text: err.response?.data?.error || "Failed to redeem", type: "error" }); }
    finally { setRedeemLoading(false); }
  };

  const fetchInsights = async () => {
    setInsightsLoading(true);
    try {
      const res = await axios.get(`${API}/api/pay/insights`, { headers });
      setInsights(res.data);
      setBudgetInput(res.data.budget || "");
    } catch { setMsg({ text: "Failed to load insights", type: "error" }); }
    finally { setInsightsLoading(false); }
  };

  const saveBudget = async () => {
    setBudgetSaving(true);
    try {
      await axios.post(`${API}/api/pay/budget`, { budget }, { headers });
      setMsg({ text: `Budget set to ₦${Number(budget).toLocaleString()}`, type: "success" });
      fetchInsights();
    } catch { setMsg({ text: "Failed to set budget", type: "error" }); }
    finally { setBudgetSaving(false); }
  };

  const verifyBvn = async () => {
    if (!bvnInput || bvnInput.length !== 11) return setMsg({ text: "Enter a valid 11-digit BVN", type: "error" });
    setBvnLoading(true);
    try {
      await axios.post(`${API}/api/pay/verify-bvn`, { bvn: bvnInput }, { headers });
      setBvnVerified(true);
      setMsg({ text: "BVN verified! Your transaction limits have been upgraded.", type: "success" });
      setBvnInput("");
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "BVN verification failed", type: "error" });
    } finally { setBvnLoading(false); }
  };

  const verifyNin = async () => {
    if (!ninInput || ninInput.length !== 11) return setMsg({ text: "Enter a valid 11-digit NIN", type: "error" });
    setNinLoading(true);
    try {
      await axios.post(`${API}/api/pay/verify-nin`, { nin: ninInput }, { headers });
      setNinVerified(true);
      setMsg({ text: "NIN verified! Your transaction limits have been upgraded.", type: "success" });
      setNinInput("");
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "NIN verification failed", type: "error" });
    } finally { setNinLoading(false); }
  };

  const fetchBanks = async () => {
    try {
      const res = await axios.get(`${API}/api/pay/banks`);
      setBanks(res.data || []);
    } catch {}
  };

  const fundWallet = async (amount) => {
    const amt = amount || fundAmount;
    if (!amt || Number(amt) < 100) {
      setMsg({
        text: "Minimum deposit is ₦100",
        type: "error"
      });
      return;
    }
    setFundLoading(true);
    try {
      const res = await axios.post(`${API}/api/pay/fund-wallet`, { amount: amt }, { headers });

      if (res.data?.status === "pending") {
        setMsg({
          text: `${res.data.message || "Your funding attempt is being checked. Do not retry yet."} Reference: ${res.data.reference || "Unavailable"}`,
          type: "error"
        });
        return;
      }

      if (!res.data?.paymentUrl) {
        setMsg({
          text: "Payment link was not returned. Please contact support before trying again.",
          type: "error"
        });
        return;
      }

      window.location.href = res.data.paymentUrl;
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Failed to initialize payment", type: "error" });
    } finally { setFundLoading(false); }
  };

  const sendMoney = async (pin) => {
    setMsg({ text: "", type: "" });
    if (!sendForm.recipientEmail || !sendForm.amount) { setMsg({ text: "Please fill all fields", type: "error" }); return; }
    setSendLoading(true);
    try {
      const res = await axios.post(`${API}/api/pay/send`, { ...sendForm, pin }, { headers });
      setMsg({ text: res.data.message, type: "success" });
      setSendForm({ recipientEmail: "", amount: "", note: "" });
      fetchDashboard();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Transfer failed", type: "error" });
    } finally { setSendLoading(false); }
  };

  const verifyAccount = async () => {
    if (!withdrawForm.accountNumber || !withdrawForm.bankCode) return;
    setVerifyingAccount(true);
    try {
      const res = await axios.post(`${API}/api/pay/verify-account`, { accountNumber: withdrawForm.accountNumber, bankCode: withdrawForm.bankCode }, { headers });
      setWithdrawForm(prev => ({ ...prev, accountName: res.data.accountName }));
      setMsg({ text: `Account verified: ${res.data.accountName}`, type: "success" });
    } catch {
      setMsg({ text: "Could not verify account", type: "error" });
    } finally { setVerifyingAccount(false); }
  };

  useEffect(() => {
    let cancelled = false;

    const loadPendingWithdrawal = async () => {
      try {
        const response = await axios.get(
          `${API}/api/pay/withdrawals/pending`,
          { headers }
        );

        if (cancelled || !response.data?.withdrawal) return;

        setWithdrawalPending(true);
        setWithdrawalReference(response.data.withdrawal.reference);
        setMsg({
          text: "You have a withdrawal awaiting bank confirmation. Please do not submit another withdrawal.",
          type: "success"
        });
      } catch (error) {
        // A temporary lookup failure must not block normal page loading.
      }
    };

    loadPendingWithdrawal();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!withdrawalPending || !withdrawalReference) return undefined;

    let cancelled = false;

    const checkWithdrawal = async () => {
      try {
        const response = await axios.get(
          `${API}/api/pay/withdrawals/${encodeURIComponent(withdrawalReference)}`,
          { headers }
        );

        if (cancelled) return;

        const item = response.data?.withdrawal;
        if (!item) return;

        if (item.status === "successful") {
          setMsg({
            text: `₦${Number(item.amount).toLocaleString()} was successfully sent to ${item.accountName}.`,
            type: "success"
          });

          setWithdrawForm({
            amount: "",
            bankCode: "",
            accountNumber: "",
            accountName: ""
          });
          setWithdrawRequestKey("");
          setWithdrawalPending(false);
          setWithdrawalReference("");
          fetchDashboard();

        } else if (["reversed", "failed"].includes(item.status)) {
          setMsg({
            text: item.failureReason ||
              "The transfer failed and the reserved amount was returned to your wallet.",
            type: "error"
          });

          setWithdrawForm({
            amount: "",
            bankCode: "",
            accountNumber: "",
            accountName: ""
          });
          setWithdrawRequestKey("");
          setWithdrawalPending(false);
          setWithdrawalReference("");
          fetchDashboard();
        }

      } catch (error) {
        // Keep the withdrawal locked if status lookup temporarily fails.
      }
    };

    checkWithdrawal();
    const timer = setInterval(checkWithdrawal, 15000);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [withdrawalPending, withdrawalReference]);

  const withdraw = async (pin) => {
    setMsg({ text: "", type: "" });

    if (
      !withdrawForm.amount ||
      !withdrawForm.bankCode ||
      !withdrawForm.accountNumber ||
      !withdrawForm.accountName
    ) {
      setMsg({
        text: "Please fill all fields and verify account",
        type: "error"
      });
      return;
    }

    if (withdrawalPending) {
      setMsg({
        text: "Your previous withdrawal is still being processed. Please wait for confirmation.",
        type: "error"
      });
      return;
    }

    setWithdrawLoading(true);

    try {
      const requestKey = withdrawRequestKey || crypto.randomUUID();

      if (!withdrawRequestKey) {
        setWithdrawRequestKey(requestKey);
      }

      const res = await axios.post(
        `${API}/api/pay/withdraw`,
        { ...withdrawForm, pin, idempotencyKey: requestKey },
        { headers }
      );

      if (res.data.status === "successful") {
        setMsg({ text: res.data.message, type: "success" });
        setWithdrawForm({
          amount: "",
          bankCode: "",
          accountNumber: "",
          accountName: ""
        });
        setWithdrawRequestKey("");
        setWithdrawalPending(false);
        setWithdrawalReference("");
        fetchDashboard();

      } else if (
        ["processing", "pending", "review"].includes(res.data.status)
      ) {
        setWithdrawalPending(true);
        setWithdrawalReference(res.data.reference || "");
        setMsg({ text: res.data.message, type: "success" });

      } else if (["reversed", "failed"].includes(res.data.status)) {
        setMsg({ text: res.data.message, type: "error" });
        setWithdrawForm({
          amount: "",
          bankCode: "",
          accountNumber: "",
          accountName: ""
        });
        setWithdrawRequestKey("");
        setWithdrawalPending(false);
        setWithdrawalReference("");
        fetchDashboard();

      } else {
        setMsg({
          text: res.data.message || "Withdrawal status is being checked.",
          type: "success"
        });
      }

    } catch (err) {
      setMsg({
        text: err.response?.data?.error || "Withdrawal failed",
        type: "error"
      });
    } finally {
      setWithdrawLoading(false);
    }
  };

  const buyAirtime = async (pin) => {
    setMsg({ text: "", type: "" });
    if (!airtimeForm.phone || !airtimeForm.amount || !airtimeForm.network) {
      setMsg({ text: "Please fill all fields", type: "error" }); return;
    }
    setAirtimeLoading(true);
    try {
      const res = await axios.post(`${API}/api/pay/airtime`, { ...airtimeForm, pin }, { headers });
      setMsg({ text: res.data.message, type: "success" });
      setAirtimeForm({ phone: "", amount: "", network: "" });
      fetchDashboard();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Airtime purchase failed", type: "error" });
    } finally { setAirtimeLoading(false); }
  };

  const fetchDataPlans = async (network) => {
    setDataPlansLoading(true);
    setDataPlans([]);
    try {
      const res = await axios.get(`${API}/api/pay/data-plans/${network}`, { headers });
      setDataPlans(res.data.plans || []);
    } catch { setMsg({ text: "Failed to load data plans", type: "error" }); }
    finally { setDataPlansLoading(false); }
  };
  const buyData = async (pin) => {
    if (!dataForm.phone || !dataForm.network || !dataForm.planId) {
      return setMsg({ text: "Please select network, plan and enter phone number", type: "error" });
    }
    setDataLoading(true);
    try {
      const res = await axios.post(`${API}/api/pay/data`, { ...dataForm, pin }, { headers });
      setMsg({ text: res.data.message, type: "success" });
      setDataForm({ phone: "", network: "", planId: "", planName: "", amount: "" });
      setDataPlans([]);
      fetchDashboard();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Data purchase failed", type: "error" });
    } finally { setDataLoading(false); }
  };
  const verifyMeter = async () => {
    if (!elecForm.meterNumber || !elecForm.disco || !elecForm.meterType) {
      return setMsg({ text: "Please select disco and enter meter number", type: "error" });
    }
    setElecVerifying(true);
    setElecVerified(false);
    try {
      const res = await axios.post(`${API}/api/pay/electricity/verify`, elecForm, { headers });
      setElecForm(prev => ({ ...prev, customerName: res.data.data?.name || res.data.data?.customer_name || "Verified" }));
      setElecVerified(true);
      setMsg({ text: "Meter verified successfully", type: "success" });
    } catch {
      setMsg({ text: "Could not verify meter. Check the number and try again.", type: "error" });
    } finally { setElecVerifying(false); }
  };
  const payElectricity = async (pin) => {
    if (!elecVerified) return setMsg({ text: "Please verify your meter first", type: "error" });
    if (!elecForm.amount || Number(elecForm.amount) < 500) return setMsg({ text: "Minimum payment is N500", type: "error" });
    setElecLoading(true);
    try {
      const res = await axios.post(`${API}/api/pay/electricity`, { ...elecForm, pin }, { headers });
      setMsg({ text: res.data.message, type: "success" });
      setElecForm({ meterNumber: "", disco: "", meterType: "prepaid", amount: "", customerName: "" });
      setElecVerified(false);
      fetchDashboard();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Payment failed", type: "error" });
    } finally { setElecLoading(false); }
  };
  const fetchCtvPlans = async (provider) => {
    setCtvPlansLoading(true);
    setCtvPlans([]);
    try {
      const res = await axios.get(`${API}/api/pay/cabletv/plans/${provider}`, { headers });
      setCtvPlans(res.data.plans || []);
    } catch { setMsg({ text: "Failed to load plans", type: "error" }); }
    finally { setCtvPlansLoading(false); }
  };
  const verifySmartcard = async () => {
    if (!ctvForm.smartcardNumber || !ctvForm.provider) return setMsg({ text: "Select provider and enter smartcard number", type: "error" });
    setCtvVerifying(true);
    setCtvVerified(false);
    try {
      const res = await axios.post(`${API}/api/pay/cabletv/verify`, ctvForm, { headers });
      setCtvForm(prev => ({ ...prev, customerName: res.data.data?.name || res.data.data?.customer_name || "Verified" }));
      setCtvVerified(true);
      setMsg({ text: "Smartcard verified successfully", type: "success" });
    } catch { setMsg({ text: "Could not verify smartcard. Check the number and try again.", type: "error" }); }
    finally { setCtvVerifying(false); }
  };
  const payCableTV = async (pin) => {
    if (!ctvVerified) return setMsg({ text: "Please verify your smartcard first", type: "error" });
    if (!ctvForm.planId) return setMsg({ text: "Please select a package", type: "error" });
    setCtvLoading(true);
    try {
      const res = await axios.post(`${API}/api/pay/cabletv`, { ...ctvForm, pin }, { headers });
      setMsg({ text: res.data.message, type: "success" });
      setCtvForm({ smartcardNumber: "", provider: "", planId: "", planName: "", amount: "", customerName: "" });
      setCtvVerified(false);
      setCtvPlans([]);
      fetchDashboard();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Payment failed", type: "error" });
    } finally { setCtvLoading(false); }
  };
  const requirePin = (onSuccess) => {
    if (!pinSet) { setShowSetPin(true); return; }
    setPinInput("");
    setPinError("");
    setPinModal({ open: true, onSuccess });
  };
  const confirmPin = async () => {
    if (pinInput.length !== 4) return setPinError("Enter 4-digit PIN");
    setPinLoading(true);
    try {
      await axios.post(`${API}/api/pay/pin/verify`, { pin: pinInput }, { headers });
      const cb = pinModal.onSuccess;
      const confirmedPin = pinInput;
      setPinModal({ open: false, onSuccess: null });
      setPinInput("");
      cb && cb(confirmedPin);
    } catch (err) {
      setPinError(err.response?.data?.error || "Incorrect PIN");
    } finally { setPinLoading(false); }
  };
  const setWalletPin = async () => {
    if (newPin.length !== 4) return setMsg({ text: "PIN must be 4 digits", type: "error" });
    try {
      if (newPin !== confirmNewPin) {
        return setMsg({ text: "PINs do not match", type: "error" });
      }
      await axios.post(`${API}/api/pay/pin/set`, { pin: newPin }, { headers });
      setPinSet(true);
      setShowSetPin(false);
      setConfirmNewPin("");
      setNewPin("");
      setMsg({ text: "Wallet PIN set successfully!", type: "success" });
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Failed to set PIN", type: "error" });
    }
  }

  const changeWalletPin = async () => {
    if (oldPin.length !== 4 || changePin.length !== 4 || confirmChangePin.length !== 4) {
      return setMsg({ text: "All PIN fields must be exactly 4 digits", type: "error" });
    }
    if (changePin !== confirmChangePin) {
      return setMsg({ text: "New PIN and confirm PIN do not match", type: "error" });
    }

    setChangeLoading(true);

    try {
      const res = await axios.post(
        `${API}/api/pay/pin/change`,
        {
          oldPin,
          newPin: changePin,
          confirmPin: changePin
        },
        { headers }
      );

      setMsg({
        text: res.data.message,
        type: "success"
      });

      setOldPin("");
      setChangePin("");
      if (toast) toast("🔐 Wallet PIN changed! A confirmation email has been sent.", "success");
      setShowChangePin(false);

    } catch (err) {
      setMsg({
        text: err.response?.data?.error || "Failed to change PIN",
        type: "error"
      });
    } finally {
      setChangeLoading(false);
    }
  };


  
useEffect(() => {
  if (otpTimer <= 0) return;

  const interval = setInterval(() => {
    setOtpTimer((prev) => prev - 1);
  }, 1000);

  return () => clearInterval(interval);
}, [otpTimer]);

const formatOtpTime = () => {
  const minutes = Math.floor(otpTimer / 60);
  const seconds = otpTimer % 60;
  return `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
};

const requestPinReset = async () => {
    try {
      setResetLoading(true);

      await axios.post(
        `${API}/api/pay/pin/forgot`,
        {},
        { headers }
      );

      setOtpTimer(600);

      setMsg({
        text: "OTP sent to your phone via SMS.",
        type: "success"
      });

      // Close the Enter PIN dialog
      setPinModal({
        open: false,
        onSuccess: null
      });

      // Open the Reset PIN dialog immediately
      
      
      setShowForgotPin(true);
      
    } catch (err) {
      setMsg({
        text: err.response?.data?.error || "Unable to send OTP",
        type: "error"
      });
    } finally {
      setResetLoading(false);
    }
  };

  const resetWalletPin = async () => {
    if (resetPin.length !== 4 || confirmResetPin.length !== 4) {
      return setMsg({ text: "PIN must be exactly 4 digits", type: "error" });
    }
    if (resetPin !== confirmResetPin) {
      return setMsg({ text: "PINs do not match", type: "error" });
    }

    try {
      setResetLoading(true);

      await axios.post(
        `${API}/api/pay/pin/reset`,
        {
          otp: resetOtp,
          newPin: resetPin
        },
        { headers }
      );

      setShowForgotPin(false);
      setResetOtp("");
      setResetPin("");
      setConfirmResetPin("");

      setMsg({
        text: "Wallet PIN reset successfully.",
        type: "success"
      });

    } catch (err) {
      setMsg({
        text: err.response?.data?.error || "Reset failed",
        type: "error"
      });
    } finally {
      setResetLoading(false);
    }
  };

;
  const fundBetting = async (pin) => {

    if (!betForm.platform || !betForm.bettingId || !betForm.amount) return setMsg({ text: "Please fill all fields", type: "error" });
    setBetLoading(true);
    try {
      const res = await axios.post(`${API}/api/pay/betting`, { ...betForm, pin }, { headers });
      setMsg({ text: res.data.message, type: "success" });
      setBetForm({ platform: "", bettingId: "", amount: "" });
      fetchDashboard();
    } catch (err) {
      setMsg({ text: err.response?.data?.error || "Funding failed", type: "error" });
    } finally { setBetLoading(false); }
  };
  const TABS = ["Dashboard", "Add Money", "Send Money", "Withdraw", "Airtime", "Data", "Electricity", "Cable TV", "Betting", "History", "KYC", "Insights", "Savings", "Loyalty", "Gift Cards", "Pay Links"];
  const inp = { width: "100%", padding: "12px 16px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", borderRadius: "10px", color: "var(--text-primary)", fontSize: "14px", outline: "none", boxSizing: "border-box", marginBottom: "12px" };

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", padding: "16px" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "16px" }}>
        <SkeletonBlock height="180px" borderRadius="20px" />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "10px" }}>
          {Array.from({length:8}).map((_,i) => <SkeletonBlock key={i} height="70px" borderRadius="12px" />)}
        </div>
        <SkeletonBlock height="200px" borderRadius="12px" />
      </div>
    </div>
  );

  return (
    <>
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", padding: "16px", paddingBottom: "60px" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto" }}>

        {/* HEADER */}
        <div style={{ textAlign: "center", marginBottom: "24px" }}>
          <h1 style={{ color: "var(--text-primary)", fontSize: "24px", fontWeight: "900", margin: "0 0 4px" }}>
            <span style={{ color: "var(--cta-color)" }}>TechMart</span> Pay
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>Your digital wallet</p>
        </div>

        {/* BALANCE CARD */}
        <div style={{ background: "var(--cta-primary)", borderRadius: "20px", padding: "28px", marginBottom: "20px", textAlign: "center" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"8px", margin:"0 0 8px" }}>
            <p style={{ color: "rgba(23,23,23,0.72)", fontSize: "13px", margin: 0, textTransform: "uppercase", letterSpacing: "1px" }}>Available Balance</p>
            <button onClick={() => setShowBalance(v => !v)} style={{ background:"none", border:"none", cursor:"pointer", fontSize:"18px", lineHeight:1, padding:"2px 4px" }} title={showBalance ? "Hide balance" : "Show balance"}>{showBalance ? "🙈" : "👁️"}</button>
          </div>
          <p style={{ color: "#171717", fontSize: "40px", fontWeight: "900", margin: "0 0 16px", letterSpacing: showBalance ? "normal" : "4px" }}>
            {showBalance ? `₦${(dashboard?.balance || 0).toLocaleString()}` : "₦ ••••••"}
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: "24px" }}>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "rgba(23,23,23,0.68)", fontSize: "11px", margin: "0 0 2px" }}>TOTAL IN</p>
              <p style={{ color: "#171717", fontWeight: "700", fontSize: "14px", margin: 0 }}>₦{(dashboard?.stats?.totalIn || 0).toLocaleString()}</p>
            </div>
            <div style={{ width: "1px", background: "rgba(255,255,255,0.3)" }} />
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "rgba(23,23,23,0.68)", fontSize: "11px", margin: "0 0 2px" }}>TOTAL OUT</p>
              <p style={{ color: "#171717", fontWeight: "700", fontSize: "14px", margin: 0 }}>₦{(dashboard?.stats?.totalOut || 0).toLocaleString()}</p>
            </div>
            <div style={{ width: "1px", background: "rgba(255,255,255,0.3)" }} />
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "rgba(23,23,23,0.68)", fontSize: "11px", margin: "0 0 2px" }}>TRANSACTIONS</p>
              <p style={{ color: "#171717", fontWeight: "700", fontSize: "14px", margin: 0 }}>{dashboard?.stats?.transactionCount || 0}</p>
            </div>
          </div>
        </div>

        {/* TECHMART ID QR CODE */}
        {showQr && qrDataUrl && (
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "20px", marginBottom: "20px", textAlign: "center" }}>
            <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "15px", margin: "0 0 4px" }}>🆔 Your TechMart ID</p>
            <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 16px" }}>Scan to pay or view your profile</p>
            <div style={{ background: "#0a0a0a", borderRadius: "12px", padding: "16px", display: "inline-block", marginBottom: "12px" }}>
              <img src={qrDataUrl} alt="TechMart QR" style={{ width: "160px", height: "160px", display: "block" }} />
            </div>
            <p style={{ color: "var(--cta-color)", fontWeight: "700", fontSize: "13px", margin: "0 0 12px" }}>{user?.name}</p>
            <div style={{ display: "flex", gap: "8px", justifyContent: "center" }}>
              <button onClick={() => { const a = document.createElement("a"); a.href = qrDataUrl; a.download = "techmart-qr.png"; a.click(); }} style={{ padding: "8px 16px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>⬇️ Save QR</button>
              <button onClick={() => setShowQr(false)} style={{ padding: "8px 16px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>✕ Close</button>
            </div>
          </div>
        )}

        {/* QUICK ACTIONS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "10px", marginBottom: "20px" }}>
          {[
            { icon: "➕", label: "Add Money", tab: "Add Money" },
            { icon: "📤", label: "Send", tab: "Send Money" },
            { icon: "🏦", label: "Withdraw", tab: "Withdraw" },
            { icon: "⭐", label: "Saved", tab: "Saved" },
            { icon: "🔁", label: "Recurring", tab: "Recurring" },
            { icon: "📱", label: "QR Pay", tab: "QR" },
            { icon: "🤝", label: "Ajo", tab: "Ajo" },
            { icon: "💰", label: "Cashback", tab: "Cashback" },
            { icon: "🆔", label: "My QR", tab: "QR" },
            { icon: "📱", label: "Airtime", tab: "Airtime" },
            { icon: "📶", label: "Data", tab: "Data" },
            { icon: "⚡", label: "Electricity", tab: "Electricity" },
            { icon: "📺", label: "Cable TV", tab: "Cable TV" },
            { icon: "🎯", label: "Betting", tab: "Betting" },
          ].map((a, i) => (
            <button key={i} onClick={() => { if (a.tab === "QR") { setShowQr(true); if (!qrDataUrl && user?.id) generateQr(user.id); } else setTab(a.tab); }} style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "14px 8px", cursor: "pointer", textAlign: "center" }}>
              <p style={{ fontSize: "22px", margin: "0 0 4px" }}>{a.icon}</p>
              <p style={{ color: "var(--text-primary)", fontSize: "11px", fontWeight: "600", margin: 0 }}>{a.label}</p>
            </button>
          ))}
        </div>

        {/* TABS */}
        <div className="hide-scrollbar" style={{ display: "flex", gap: "6px", marginBottom: "20px", overflowX: "auto", paddingBottom: "4px" }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 14px", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: "600", fontSize: "12px", whiteSpace: "nowrap", background: tab === t ? "var(--cta-primary)" : "var(--bg-secondary)", color: tab === t ? "#fff" : "var(--text-primary)" }}>{t}</button>
          ))}
        </div>

        {/* MESSAGE */}
        {msg.text && (
          <div style={{ background: msg.type === "success" ? "rgba(34,197,94,0.08)" : "rgba(220,38,38,0.08)", border: `1px solid ${msg.type === "success" ? "#16a34a" : "#dc2626"}`, color: msg.type === "success" ? "#15803d" : "#b91c1c", padding: "12px 16px", borderRadius: "10px", fontSize: "14px", marginBottom: "16px" }}>
            {msg.text}
          </div>
        )}

        {/* DASHBOARD TAB */}
        {tab === "Dashboard" && (
          <div>
            {dashboard?.virtualAccount ? (
              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 8px", textTransform: "uppercase" }}>Your Virtual Account</p>
                <p style={{ color: "var(--text-primary)", fontWeight: "800", fontSize: "22px", margin: "0 0 4px", letterSpacing: "2px" }}>{dashboard.virtualAccount.accountNumber}</p>
                <p style={{ color: "var(--cta-color)", fontWeight: "700", fontSize: "14px", margin: "0 0 2px" }}>{dashboard.virtualAccount.bankName}</p>
                <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>{dashboard.virtualAccount.accountName}</p>
                <p style={{ color: "#4338ca", fontSize: "12px", marginTop: "8px" }}>Transfer to this account to fund your wallet instantly</p>
              </div>
            ) : (
              <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px", textAlign: "center" }}>
                <p style={{ fontSize: "32px", margin: "0 0 8px" }}>➕</p>
                <p style={{ color: "var(--text-primary)", fontWeight: "700", marginBottom: "8px" }}>Fund Your Wallet</p>
                <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>Pay via card, USSD, or bank transfer</p>
                <button onClick={() => setTab("Add Money")} style={{ padding: "12px 24px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>
                  Add Money
                </button>
              </div>

            )}

            {!bvnVerified && !ninVerified && (
              <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.35)", borderRadius: "12px", padding: "16px", marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                <div>
                  <p style={{ color: "#4338ca", fontWeight: "700", fontSize: "14px", margin: "0 0 4px" }}>🔐 Verify Your BVN</p>
                  <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>Unlock higher limits: ₦500k/day funding, ₦200k/day transfers</p>
                </div>
                <button onClick={() => setTab("KYC")} style={{ padding: "10px 16px", background: "#6366f1", color: "#ffffff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "12px", flexShrink: 0 }}>Verify</button>
              </div>
            )}

            {(bvnVerified || ninVerified) && (
              <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.35)", borderRadius: "12px", padding: "12px 16px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px" }}>
                <p style={{ fontSize: "20px", margin: 0 }}>✅</p>
                <div>
                  <p style={{ color: "var(--text-secondary)", fontWeight: "700", fontSize: "13px", margin: "0 0 2px" }}>BVN Verified</p>
                  <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>You have access to higher transaction limits</p>
                </div>
              </div>
            )}

            {/* Bank Transfer promo */}
            <div onClick={() => setTab("Withdraw")} style={{ marginBottom:"12px",background:"var(--bg-card)",border:"1px solid rgba(255,194,26,0.25)",borderRadius:"14px",padding:"16px 18px",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",gap:"12px" }}>
              <div style={{ display:"flex",alignItems:"center",gap:"12px" }}>
                <span style={{ fontSize:"28px" }}>🏦</span>
                <div>
                  <p style={{ color:"var(--text-primary)",fontWeight:"800",fontSize:"14px",margin:"0 0 2px" }}>Transfer to Nigerian Bank</p>
                  <p style={{ color:"var(--text-secondary)",fontSize:"12px",margin:0 }}>Send money to any bank account instantly</p>
                </div>
              </div>
              <span style={{ color:"var(--cta-color)",fontWeight:"800",fontSize:"18px",flexShrink:0 }}>→</span>
            </div>

            {/* My Account */}
            <div style={{ marginBottom:"12px" }}>
              <a href="/pay/account" style={{ display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",padding:"14px 16px",background:"rgba(99,102,241,0.08)",border:"1px solid rgba(99,102,241,0.2)",borderRadius:"12px",color:"#4338ca",textDecoration:"none",fontWeight:"700",fontSize:"14px" }}>
                <span>📊 My Account — Ledger, KYC & Limits</span><span style={{flexShrink:0}}>→</span>
              </a>
            </div>

            {/* Download Statement */}
            <div style={{ marginBottom:"16px" }}>
              <a href={`${API}/api/pay/statement?month=${new Date().getMonth()+1}&year=${new Date().getFullYear()}`} target="_blank" rel="noopener noreferrer" style={{ display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",padding:"14px 16px",background:"rgba(34,197,94,0.06)",border:"1px solid rgba(34,197,94,0.15)",borderRadius:"12px",color:"#15803d",textDecoration:"none",fontWeight:"700",fontSize:"14px" }}>
                <span>📄 Download Monthly Statement</span><span style={{flexShrink:0}}>↓</span>
              </a>
            </div>

            {pinSet && (
              <div style={{ marginBottom: "16px" }}>
                <button
                  onClick={() => setShowChangePin(true)}
                  style={{
                    width: "100%",
                    padding: "14px",
                    background: "linear-gradient(135deg,#2563eb,#1d4ed8)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "10px",
                    fontWeight: "700",
                    cursor: "pointer"
                  }}
                >
                  🔑 Change Wallet PIN
                </button>
              </div>
            )}

            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "15px", margin: "0 0 12px" }}>Recent Transactions</p>
              {(dashboard?.recentTransactions || []).length === 0 ? (
                <EmptyState icon="💳" title="No transactions yet" subtitle="Fund your wallet to get started" action="Add Money" onAction={() => setTab('Add Money')} />
              ) : (
                dashboard.recentTransactions.map((tx, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border-light)" }}>
                    <div>
                      <p style={{ color: "var(--text-primary)", fontSize: "13px", fontWeight: "600", margin: "0 0 2px" }}>{tx.description}</p>
                      <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>{new Date(tx.createdAt).toLocaleDateString()}</p>
                    </div>
                    <p style={{ color: tx.type === "credit" ? "#34d399" : "#f87171", fontWeight: "700", fontSize: "14px", margin: 0 }}>
                      {tx.type === "credit" ? "+" : "-"}₦{tx.amount?.toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ADD MONEY TAB */}
        {tab === "Add Money" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Add Money to Wallet</h2>
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>Fund your wallet securely via card, USSD, or bank transfer</p>
              <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
                {[500, 1000, 2000, 5000, 10000].map(a => (
                  <button key={a} onClick={() => setFundAmount(String(a))} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${fundAmount === String(a) ? "var(--brand-yellow)" : "var(--border-color)"}`, background: fundAmount === String(a) ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: fundAmount === String(a) ? "var(--cta-color)" : "var(--text-muted)", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>N{a.toLocaleString()}</button>
                ))}
              </div>
              <input placeholder="Or enter custom amount (min N100)" type="number" value={fundAmount} onChange={e => setFundAmount(e.target.value)} style={inp} />
              <div style={{ background: "var(--bg-secondary)", borderRadius: "10px", padding: "12px 16px", marginBottom: "16px" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 4px" }}>Payment methods accepted</p>
                <p style={{ color: "var(--text-primary)", fontSize: "13px", margin: 0 }}>💳 Card &nbsp;|&nbsp; 📱 USSD &nbsp;|&nbsp; 🏦 Bank Transfer &nbsp;|&nbsp; 📲 Mobile Money</p>
              </div>
              <button onClick={() => fundWallet()} disabled={fundLoading} style={{ width: "100%", padding: "14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px" }}>
                {fundLoading ? "Redirecting..." : `Add N${Number(fundAmount || 0).toLocaleString()} to Wallet`}
              </button>
              <p style={{ color: "var(--text-muted)", fontSize: "11px", textAlign: "center", marginTop: "8px" }}>Powered by Paystack. Funds reflect instantly after payment.</p>
            </div>
          </div>
        )}

        {/* SEND MONEY TAB */}
        {tab === "Send Money" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Send Money</h2>
            {/* QR Receive Card */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
              <div>
                <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 4px" }}>🆔 Receive via QR</p>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: 0 }}>Show your QR code to receive money</p>
              </div>
              <button onClick={() => { setShowQr(true); if (!qrDataUrl && user?.id) generateQr(user.id); }} style={{ padding: "10px 16px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "12px", flexShrink: 0 }}>Show QR</button>
            </div>

            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>Send to any TechMart user instantly</p>
              <input placeholder="Recipient email address" value={sendForm.recipientEmail} onChange={e => setSendForm({...sendForm, recipientEmail: e.target.value})} style={inp} />
              <input placeholder="Amount (N)" type="number" value={sendForm.amount} onChange={e => setSendForm({...sendForm, amount: e.target.value})} style={inp} />
              <input placeholder="Note (optional)" value={sendForm.note} onChange={e => setSendForm({...sendForm, note: e.target.value})} style={inp} />
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 16px" }}>Available: ₦{(dashboard?.balance || 0).toLocaleString()}</p>
              <button onClick={() => requirePin(sendMoney)} disabled={sendLoading} style={{ width: "100%", padding: "14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px" }}>
                {sendLoading ? "Sending..." : "Send Money"}
              </button>
            </div>
          </div>
        )}

        {/* WITHDRAW TAB */}
        {tab === "Withdraw" && (
          <div>
            <div style={{background:"var(--bg-card)",border:"1px solid rgba(255,194,26,0.25)",borderRadius:"16px",padding:"20px",marginBottom:"16px"}}>
              <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"10px"}}>
                <span style={{fontSize:"32px"}}>🏦</span>
                <div>
                  <h2 style={{color:"var(--text-primary)",fontSize:"18px",fontWeight:"900",margin:"0 0 4px"}}>Transfer to Any Nigerian Bank</h2>
                  <p style={{color:"var(--text-secondary)",fontSize:"12px",margin:0}}>Withdraw from your TechMart wallet to any bank in Nigeria</p>
                </div>
              </div>
              <div style={{display:"flex",gap:"6px",flexWrap:"wrap"}}>
                {["⚡ Instant transfer","🏦 All Nigerian banks","🔒 PIN secured","💸 Min ₦500"].map(f=>(
                  <span key={f} style={{padding:"4px 10px",borderRadius:"999px",background:"rgba(255,194,26,0.1)",border:"1px solid rgba(255,194,26,0.2)",color:"var(--text-secondary)",fontSize:"11px",fontWeight:"600"}}>{f}</span>
                ))}
              </div>
            </div>
            <div style={{background:"var(--bg-card)",border:"1px solid var(--border-color)",borderRadius:"14px",padding:"20px"}}>
              <div style={{background:"rgba(255,194,26,0.06)",border:"1px solid rgba(255,194,26,0.15)",borderRadius:"10px",padding:"12px 16px",marginBottom:"16px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <span style={{color:"var(--text-muted)",fontSize:"13px"}}>Available Balance</span>
                <span style={{color:"var(--cta-color)",fontWeight:"800",fontSize:"16px"}}>₦{(dashboard?.balance || 0).toLocaleString()}</span>
              </div>
              <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>Amount to Withdraw</label>
              <input placeholder="Minimum ₦500" type="number" value={withdrawForm.amount} onChange={e=>setWithdrawForm({...withdrawForm,amount:e.target.value})} style={{...inp,marginBottom:"8px"}} />
              <div style={{display:"flex",gap:"6px",marginBottom:"16px",flexWrap:"wrap"}}>
                {[500,1000,2000,5000,10000].map(a=>(
                  <button key={a} onClick={()=>setWithdrawForm({...withdrawForm,amount:String(a)})} style={{padding:"6px 12px",borderRadius:"999px",border:"1px solid var(--border-color)",background:withdrawForm.amount==String(a)?"var(--brand-yellow)":"transparent",color:withdrawForm.amount==String(a)?"#fff":"var(--text-muted)",cursor:"pointer",fontSize:"12px",fontWeight:"600"}}>₦{a.toLocaleString()}</button>
                ))}
              </div>
              <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>Select Bank</label>
              <div style={{position:"relative",marginBottom:"14px"}}>
                <input placeholder="🔍 Search bank name..." value={bankSearch} onChange={e=>setBankSearch(e.target.value)} style={{...inp,marginBottom:"6px"}} />
                {bankSearch && (
                  <div style={{background:"var(--bg-input)",border:"1px solid var(--border-color)",borderRadius:"10px",maxHeight:"200px",overflowY:"auto",marginBottom:"6px"}}>
                    {banks.filter(b=>b.name.toLowerCase().includes(bankSearch.toLowerCase())).slice(0,8).map(b=>(
                      <div key={b.code} onClick={()=>{setWithdrawForm({...withdrawForm,bankCode:b.code,accountName:""});setBankSearch(b.name);}} style={{padding:"12px 14px",cursor:"pointer",color:"var(--text-primary)",fontSize:"14px",borderBottom:"1px solid var(--border-color)",fontWeight:withdrawForm.bankCode===b.code?"700":"400",background:withdrawForm.bankCode===b.code?"rgba(255,194,26,0.1)":"transparent"}}>
                        {b.name}
                      </div>
                    ))}
                    {banks.filter(b=>b.name.toLowerCase().includes(bankSearch.toLowerCase())).length===0&&<div style={{padding:"12px 14px",color:"var(--text-muted)",fontSize:"13px"}}>No banks found</div>}
                  </div>
                )}
                {withdrawForm.bankCode&&<div style={{background:"rgba(99,102,241,0.08)",border:"1px solid rgba(99,102,241,0.2)",borderRadius:"8px",padding:"8px 12px",fontSize:"13px",color:"#4338ca",fontWeight:"600"}}>✓ {banks.find(b=>b.code===withdrawForm.bankCode)?.name||withdrawForm.bankCode}</div>}
              </div>
              <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>Account Number</label>
              <div style={{display:"flex",gap:"8px",marginBottom:"12px"}}>
                <input placeholder="10-digit account number" value={withdrawForm.accountNumber} onChange={e=>setWithdrawForm({...withdrawForm,accountNumber:e.target.value,accountName:""})} style={{...inp,marginBottom:0,flex:1,fontFamily:"monospace",letterSpacing:"2px",fontSize:"16px"}} maxLength={10} />
                <button onClick={verifyAccount} disabled={verifyingAccount||withdrawForm.accountNumber.length!==10||!withdrawForm.bankCode} style={{padding:"12px 16px",background:withdrawForm.accountNumber.length===10&&withdrawForm.bankCode?"linear-gradient(135deg,#6366f1,#4f46e5)":"var(--bg-secondary)",color:withdrawForm.accountNumber.length===10&&withdrawForm.bankCode?"#fff":"var(--text-muted)",border:"none",borderRadius:"10px",cursor:withdrawForm.accountNumber.length===10&&withdrawForm.bankCode?"pointer":"not-allowed",fontSize:"13px",fontWeight:"700",flexShrink:0}}>
                  {verifyingAccount?"⏳":"Verify"}
                </button>
              </div>
              {withdrawForm.accountName && (
                <div style={{background:"rgba(34,197,94,0.08)",border:"1px solid rgba(34,197,94,0.3)",borderRadius:"10px",padding:"12px 16px",marginBottom:"14px",display:"flex",alignItems:"center",gap:"10px"}}>
                  <span style={{fontSize:"20px"}}>✅</span>
                  <div>
                    <p style={{color:"#22c55e",fontWeight:"800",fontSize:"15px",margin:0}}>{withdrawForm.accountName}</p>
                    <p style={{color:"var(--text-muted)",fontSize:"11px",margin:"2px 0 0"}}>Account verified — ready to withdraw</p>
                  </div>
                </div>
              )}
              {withdrawForm.accountName && Number(withdrawForm.amount)>=500 && (
                <div style={{background:"var(--bg-secondary)",border:"1px solid var(--border-color)",borderRadius:"10px",padding:"14px 16px",marginBottom:"14px"}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:"8px"}}>
                    <span style={{color:"var(--text-muted)",fontSize:"13px"}}>You send</span>
                    <span style={{color:"var(--text-primary)",fontWeight:"700",fontSize:"14px"}}>₦{Number(withdrawForm.amount).toLocaleString()}</span>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:"8px"}}>
                    <span style={{color:"var(--text-muted)",fontSize:"13px"}}>Recipient</span>
                    <span style={{color:"var(--text-primary)",fontWeight:"700",fontSize:"13px"}}>{withdrawForm.accountName}</span>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",paddingTop:"8px",borderTop:"1px solid var(--border-color)"}}>
                    <span style={{color:"var(--text-muted)",fontSize:"13px"}}>Arrival</span>
                    <span style={{color:"#22c55e",fontWeight:"700",fontSize:"13px"}}>⚡ 1–2 minutes</span>
                  </div>
                </div>
              )}
              <button onClick={()=>requirePin(withdraw)} disabled={withdrawLoading||withdrawalPending||!withdrawForm.accountName||Number(withdrawForm.amount)<500} style={{width:"100%",padding:"16px",background:(withdrawForm.accountName&&Number(withdrawForm.amount)>=500&&!withdrawLoading&&!withdrawalPending)?"var(--cta-primary)":"var(--bg-secondary)",color:(withdrawForm.accountName&&Number(withdrawForm.amount)>=500&&!withdrawLoading&&!withdrawalPending)?"#fff":"var(--text-muted)",border:"none",borderRadius:"12px",cursor:(withdrawForm.accountName&&Number(withdrawForm.amount)>=500&&!withdrawLoading&&!withdrawalPending)?"pointer":"not-allowed",fontWeight:"800",fontSize:"16px",transition:"background 0.2s"}}>
                {withdrawalPending?"⏳ Awaiting bank confirmation":withdrawLoading?"⏳ Processing...":(withdrawForm.accountName&&Number(withdrawForm.amount)>=500&&!withdrawLoading&&!withdrawalPending)?`🏦 Withdraw ₦${Number(withdrawForm.amount).toLocaleString()} to Bank`:"Enter amount and verify account"}
              </button>
              <p style={{color:"var(--text-muted)",fontSize:"11px",textAlign:"center",margin:"10px 0 0"}}>🔐 Your wallet PIN is required to confirm this transfer</p>
            </div>
          </div>
        )}

                {/* SAVINGS VAULT TAB */}
        {tab === "Savings" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "4px" }}>🏦 Savings Vault</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>Lock funds and earn 5% monthly interest</p>

            {/* Lock Form */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>Lock New Savings</p>
              <input type="number" placeholder="Amount to lock (min ₦1,000)" value={vaultForm.amount} onChange={e => setVaultForm({...vaultForm, amount: e.target.value})} style={inp} />
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 10px" }}>Choose lock period:</p>
              <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                {[{days: 7, label: "7 Days"}, {days: 30, label: "30 Days"}, {days: 90, label: "90 Days"}].map(({days, label}) => {
                  const interest = vaultForm.amount ? Math.floor(Number(vaultForm.amount) * 0.05/30 * days) : 0;
                  return (
                    <div key={days} onClick={() => setVaultForm({...vaultForm, lockDays: days})} style={{ flex: 1, padding: "10px 6px", borderRadius: "8px", border: `2px solid ${vaultForm.lockDays === days ? "var(--brand-yellow)" : "var(--border-color)"}`, background: vaultForm.lockDays === days ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", cursor: "pointer", textAlign: "center" }}>
                      <p style={{ color: vaultForm.lockDays === days ? "var(--cta-color)" : "var(--text-muted)", fontWeight: "700", fontSize: "13px", margin: "0 0 2px" }}>{label}</p>
                      {interest > 0 && <p style={{ color: "var(--text-secondary)", fontSize: "10px", margin: 0 }}>+₦{interest.toLocaleString()}</p>}
                    </div>
                  );
                })}
              </div>
              {vaultForm.amount && Number(vaultForm.amount) >= 1000 && (
                <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.35)", borderRadius: "8px", padding: "10px", marginBottom: "12px" }}>
                  <p style={{ color: "#4338ca", fontSize: "13px", margin: 0, fontWeight: "700" }}>
                    You'll earn ₦{Math.floor(Number(vaultForm.amount) * 0.05/30 * vaultForm.lockDays).toLocaleString()} interest — Total: ₦{(Number(vaultForm.amount) + Math.floor(Number(vaultForm.amount) * 0.05/30 * vaultForm.lockDays)).toLocaleString()}
                  </p>
                </div>
              )}
              <button onClick={() => requirePin(lockVault)} disabled={vaultLoading} style={{ width: "100%", padding: "14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px" }}>
                {vaultLoading ? "Processing..." : "🔒 Lock Savings"}
              </button>
            </div>

            {/* My Vaults */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: 0 }}>My Vaults</p>
                <button onClick={fetchVaults} style={{ padding: "6px 12px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}>🔄 Refresh</button>
              </div>
              {vaultLoading ? <p style={{ color: "var(--text-muted)" }}>Loading...</p> :
               vaults.length === 0 ? <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "20px 0" }}>No savings vaults yet</p> :
               vaults.map((v, i) => {
                 const matured = new Date() >= new Date(v.maturityDate);
                 const daysLeft = Math.ceil((new Date(v.maturityDate) - new Date()) / (1000*60*60*24));
                 return (
                   <div key={i} style={{ background: "var(--bg-input)", border: `1px solid ${v.status === "withdrawn" ? "var(--border-color)" : matured ? "#6366f1" : "var(--brand-yellow)"}`, borderRadius: "10px", padding: "14px", marginBottom: "10px" }}>
                     <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                       <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: 0 }}>₦{v.amount.toLocaleString()}</p>
                       <span style={{ background: v.status === "withdrawn" ? "var(--bg-secondary)" : matured ? "rgba(99,102,241,0.10)" : "rgba(255,194,26,0.10)", color: v.status === "withdrawn" ? "var(--text-secondary)" : matured ? "#4338ca" : "#765000", padding: "2px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700" }}>
                         {v.status === "withdrawn" ? "WITHDRAWN" : matured ? "MATURED ✅" : `${daysLeft}d left`}
                       </span>
                     </div>
                     <p style={{ color: "var(--text-secondary)", fontSize: "12px", margin: "0 0 4px" }}>+₦{v.expectedInterest.toLocaleString()} interest • {v.lockDays} days</p>
                     <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 8px" }}>Matures: {new Date(v.maturityDate).toLocaleDateString("en-NG")}</p>
                     {(matured || v.status === "matured") && v.status !== "withdrawn" && (
                       <button onClick={() => withdrawVault(v._id)} style={{ width: "100%", padding: "10px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#ffffff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "13px" }}>
                         💰 Withdraw ₦{(v.amount + v.expectedInterest).toLocaleString()}
                       </button>
                     )}
                   </div>
                 );
               })
              }
            </div>
          </div>
        )}

        {/* LOYALTY TAB */}
        {tab === "Loyalty" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "4px" }}>🎯 Loyalty Points</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>Earn 1 point per ₦1,000 spent • 100 points = ₦500</p>

            {!loyalty ? (
              <button onClick={fetchLoyalty} disabled={loyaltyLoading} style={{ width: "100%", padding: "14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700" }}>
                {loyaltyLoading ? "Loading..." : "🎯 Load My Points"}
              </button>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Points Card */}
                <div style={{ background: "var(--cta-primary)", borderRadius: "16px", padding: "24px", textAlign: "center" }}>
                  <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "12px", margin: "0 0 6px", textTransform: "uppercase", letterSpacing: "1px" }}>Your Points</p>
                  <p style={{ color: "#fff", fontSize: "48px", fontWeight: "900", margin: "0 0 4px" }}>{loyalty.points}</p>
                  <p style={{ color: "rgba(255,255,255,0.8)", fontSize: "13px", margin: "0 0 16px" }}>Worth ₦{loyalty.walletValue.toLocaleString()}</p>
                  {loyalty.points >= 100 && (
                    <button onClick={redeemPoints} disabled={redeemLoading} style={{ padding: "12px 24px", background: "#fff", color: "var(--cta-color)", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "800", fontSize: "14px" }}>
                      {redeemLoading ? "Redeeming..." : `🎁 Redeem ${Math.floor(loyalty.points/100)*100} pts for ₦${Math.floor(loyalty.points/100)*500}`}
                    </button>
                  )}
                </div>

                {/* Stats */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", textAlign: "center" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 4px", textTransform: "uppercase" }}>Total Earned</p>
                    <p style={{ color: "var(--cta-color)", fontWeight: "800", fontSize: "20px", margin: 0 }}>{loyalty.totalEarned}</p>
                  </div>
                  <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", textAlign: "center" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 4px", textTransform: "uppercase" }}>Next Reward</p>
                    <p style={{ color: "#4338ca", fontWeight: "800", fontSize: "20px", margin: 0 }}>{loyalty.nextReward} pts</p>
                  </div>
                </div>

                {/* Progress to next reward */}
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "13px", margin: 0 }}>Progress to next ₦500 reward</p>
                    <p style={{ color: "var(--cta-color)", fontSize: "13px", margin: 0 }}>{loyalty.points % 100}/100</p>
                  </div>
                  <div style={{ background: "var(--bg-secondary)", borderRadius: "6px", height: "8px" }}>
                    <div style={{ width: `${(loyalty.points % 100)}%`, height: "8px", borderRadius: "6px", background: "var(--cta-primary)", transition: "width 0.5s ease" }} />
                  </div>
                  <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "8px 0 0" }}>Spend ₦{loyalty.nextReward * 1000} more to earn your next ₦500 reward</p>
                </div>

                <button onClick={fetchLoyalty} style={{ padding: "10px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "8px", cursor: "pointer", fontSize: "12px" }}>🔄 Refresh</button>
              </div>
            )}
          </div>
        )}

        {/* GIFT CARDS TAB */}
        {tab === "Gift Cards" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "4px" }}>🎁 Gift Cards</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>Buy & send TechMart gift cards — expires in 6 months</p>

            {/* Buy Gift Card */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>Buy a Gift Card</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
                {[2000, 5000, 10000, 20000].map(amt => (
                  <button key={amt} onClick={() => purchaseGiftCard(amt)} disabled={giftCardLoading} style={{ padding: "16px", borderRadius: "10px", border: "1px solid var(--border-color)", background: "var(--bg-input)", cursor: "pointer", textAlign: "center" }}>
                    <p style={{ color: "var(--cta-color)", fontWeight: "900", fontSize: "18px", margin: "0 0 4px" }}>₦{amt.toLocaleString()}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>TechMart Gift Card</p>
                  </button>
                ))}
              </div>
              <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>💳 Paid from your wallet balance • Valid for 6 months</p>
            </div>

            {/* Redeem Gift Card */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>Redeem a Gift Card</p>
              <div style={{ display: "flex", gap: "8px" }}>
                <input placeholder="TECH-XXXX-XXXX-XXXX" value={redeemCode} onChange={e => setRedeemCode(e.target.value.toUpperCase())} style={{ ...inp, marginBottom: 0, flex: 1, letterSpacing: "2px" }} />
                <button onClick={redeemGiftCard} disabled={redeemLoading} style={{ padding: "12px 16px", background: "#6366f1", color: "#ffffff", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "13px", flexShrink: 0 }}>
                  {redeemLoading ? "..." : "Redeem"}
                </button>
              </div>
            </div>

            {/* My Gift Cards */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: 0 }}>My Gift Cards</p>
                <button onClick={fetchMyGiftCards} style={{ padding: "6px 12px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}>🔄 Load</button>
              </div>
              {giftCards.length === 0 ? <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "16px 0" }}>No gift cards yet</p> :
                giftCards.map((gc, i) => (
                  <div key={i} style={{ background: "var(--bg-input)", border: `1px solid ${gc.status === "active" ? "var(--brand-yellow)" : "var(--border-color)"}`, borderRadius: "10px", padding: "14px", marginBottom: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                      <p style={{ color: "var(--cta-color)", fontWeight: "900", fontSize: "16px", margin: 0 }}>₦{gc.amount.toLocaleString()}</p>
                      <span style={{ background: gc.status === "active" ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: gc.status === "active" ? "var(--cta-color)" : "var(--text-muted)", padding: "2px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "700" }}>{gc.status.toUpperCase()}</span>
                    </div>
                    <p style={{ color: "var(--text-primary)", fontFamily: "monospace", fontSize: "14px", fontWeight: "700", margin: "0 0 4px", letterSpacing: "2px" }}>{gc.code}</p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>Expires: {new Date(gc.expiresAt).toLocaleDateString("en-NG")}</p>
                      {gc.status === "active" && (
                        <button onClick={() => { navigator.clipboard?.writeText(gc.code); setMsg({ text: "Code copied!", type: "success" }); }} style={{ padding: "4px 10px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-primary)", borderRadius: "6px", cursor: "pointer", fontSize: "11px" }}>📋 Copy</button>
                      )}
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* PAY LINKS TAB */}
        {tab === "Pay Links" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "4px" }}>🔗 Payment Links</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "16px" }}>Create a link to receive money from anyone</p>

            {/* Create Link */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>Create Payment Link</p>
              <input type="number" placeholder="Amount (₦)" value={payLinkForm.amount} onChange={e => setPayLinkForm({...payLinkForm, amount: e.target.value})} style={inp} />
              <input placeholder="Description (optional — e.g. For groceries)" value={payLinkForm.description} onChange={e => setPayLinkForm({...payLinkForm, description: e.target.value})} style={inp} />
              <button onClick={createPayLink} disabled={payLinkLoading} style={{ width: "100%", padding: "14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px" }}>
                {payLinkLoading ? "Creating..." : "🔗 Create Payment Link"}
              </button>
            </div>

            {/* New Link Result */}
            {newLink && (
              <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.35)", borderRadius: "12px", padding: "16px", marginBottom: "16px" }}>
                <p style={{ color: "#4338ca", fontWeight: "700", fontSize: "14px", margin: "0 0 8px" }}>✅ Payment Link Created!</p>
                <p style={{ color: "var(--text-primary)", fontSize: "12px", fontFamily: "monospace", margin: "0 0 10px", wordBreak: "break-all" }}>{newLink.url}</p>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={() => { navigator.clipboard?.writeText(newLink.url); setMsg({ text: "Link copied!", type: "success" }); }} style={{ flex: 1, padding: "10px", background: "#6366f1", color: "#ffffff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "13px" }}>📋 Copy Link</button>
                  <button onClick={() => { window.open(`https://wa.me/?text=Pay me ₦${newLink.amount.toLocaleString()} via TechMart: ${newLink.url}`, "_blank"); }} style={{ flex: 1, padding: "10px", background: "#25d366", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "13px" }}>💬 Share on WhatsApp</button>
                </div>
              </div>
            )}

            {/* My Links */}
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: 0 }}>My Payment Links</p>
                <button onClick={fetchMyPayLinks} style={{ padding: "6px 12px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "6px", cursor: "pointer", fontSize: "12px" }}>🔄 Load</button>
              </div>
              {payLinks.length === 0 ? <p style={{ color: "var(--text-muted)", textAlign: "center", padding: "16px 0" }}>No payment links yet</p> :
                payLinks.map((pl, i) => (
                  <div key={i} style={{ background: "var(--bg-input)", border: "1px solid var(--border-color)", borderRadius: "10px", padding: "14px", marginBottom: "10px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <p style={{ color: "var(--cta-color)", fontWeight: "700", fontSize: "16px", margin: 0 }}>₦{pl.amount.toLocaleString()}</p>
                      <p style={{ color: "var(--text-secondary)", fontWeight: "700", fontSize: "12px", margin: 0 }}>₦{pl.totalCollected.toLocaleString()} collected</p>
                    </div>
                    {pl.description && <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 6px" }}>{pl.description}</p>}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>{pl.paidCount} payment(s) received</p>
                      <button onClick={() => { const url = `${window.location.origin}/pay/link/${pl.linkId}`; navigator.clipboard?.writeText(url); setMsg({ text: "Link copied!", type: "success" }); }} style={{ padding: "4px 10px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-primary)", borderRadius: "6px", cursor: "pointer", fontSize: "11px" }}>📋 Copy</button>
                    </div>
                  </div>
                ))
              }
            </div>
          </div>
        )}

        {/* INSIGHTS TAB */}
        {tab === "Insights" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>💳 Spend Intelligence</h2>
            {!insights ? (
              <button onClick={fetchInsights} disabled={insightsLoading} style={{ width: "100%", padding: "14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px" }}>
                {insightsLoading ? "Loading..." : "📊 Load My Insights"}
              </button>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

                {/* Budget Alert */}
                {insights.budgetAlert && (
                  <div style={{ background: "rgba(255,194,26,0.10)", border: "1px solid var(--brand-yellow)", borderRadius: "12px", padding: "14px 16px", display: "flex", alignItems: "center", gap: "10px" }}>
                    <span style={{ fontSize: "20px" }}>⚠️</span>
                    <p style={{ color: "var(--cta-color)", fontWeight: "700", fontSize: "13px", margin: 0 }}>You have used {insights.budgetProgress}% of your ₦{Number(insights.budget).toLocaleString()} monthly budget!</p>
                  </div>
                )}

                {/* This Month vs Last Month */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", textAlign: "center" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 6px", textTransform: "uppercase" }}>This Month</p>
                    <p style={{ color: "var(--cta-color)", fontWeight: "900", fontSize: "20px", margin: "0 0 4px" }}>₦{Number(insights.thisMonth).toLocaleString()}</p>
                    <p style={{ color: insights.change >= 0 ? "#dc2626" : "#34d399", fontSize: "11px", margin: 0 }}>{insights.change >= 0 ? "▲" : "▼"} {Math.abs(insights.change)}% vs last month</p>
                  </div>
                  <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px", textAlign: "center" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 6px", textTransform: "uppercase" }}>Last Month</p>
                    <p style={{ color: "var(--text-primary)", fontWeight: "900", fontSize: "20px", margin: "0 0 4px" }}>₦{Number(insights.lastMonth).toLocaleString()}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>Top: {insights.topCategory}</p>
                  </div>
                </div>

                {/* Budget Progress */}
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
                    <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: 0 }}>Monthly Budget</p>
                    <p style={{ color: "var(--cta-color)", fontWeight: "700", fontSize: "13px", margin: 0 }}>{insights.budgetProgress}%</p>
                  </div>
                  {insights.budget > 0 ? (
                    <div style={{ background: "var(--bg-secondary)", borderRadius: "6px", height: "8px", marginBottom: "10px" }}>
                      <div style={{ width: `${insights.budgetProgress}%`, height: "8px", borderRadius: "6px", background: insights.budgetProgress >= 80 ? "#dc2626" : "#34d399", transition: "width 0.5s ease" }} />
                    </div>
                  ) : (
                    <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 10px" }}>No budget set yet</p>
                  )}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input type="number" placeholder="Set monthly budget (₦)" value={budget} onChange={e => setBudgetInput(e.target.value)} style={{ flex: 1, padding: "10px 14px", background: "var(--bg-input)", border: "1px solid var(--border-color)", borderRadius: "8px", color: "var(--text-primary)", fontSize: "13px" }} />
                    <button onClick={saveBudget} disabled={budgetSaving} style={{ padding: "10px 16px", background: "#6366f1", color: "#ffffff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "700", fontSize: "13px" }}>
                      {budgetSaving ? "..." : "Set"}
                    </button>
                  </div>
                </div>

                {/* Category Breakdown */}
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                  <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>Spending by Category</p>
                  {Object.keys(insights.categories).length === 0 ? (
                    <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>No spending this month yet</p>
                  ) : (
                    Object.entries(insights.categories).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
                      const total = insights.thisMonth || 1;
                      const pct = Math.round((amt / total) * 100);
                      return (
                        <div key={cat} style={{ marginBottom: "10px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                            <p style={{ color: "var(--text-primary)", fontSize: "13px", margin: 0 }}>{cat}</p>
                            <p style={{ color: "var(--cta-color)", fontWeight: "700", fontSize: "13px", margin: 0 }}>₦{amt.toLocaleString()} ({pct}%)</p>
                          </div>
                          <div style={{ background: "var(--bg-secondary)", borderRadius: "4px", height: "6px" }}>
                            <div style={{ width: `${pct}%`, height: "6px", borderRadius: "4px", background: "var(--cta-primary)" }} />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Monthly Trend */}
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
                  <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "14px", margin: "0 0 12px" }}>6-Month Trend</p>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", height: "80px" }}>
                    {insights.monthlyTrend.map((m, i) => {
                      const max = Math.max(...insights.monthlyTrend.map(x => x.total), 1);
                      const h = Math.max((m.total / max) * 70, 4);
                      return (
                        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                          <div style={{ width: "100%", height: `${h}px`, background: i === 5 ? "var(--cta-primary)" : "var(--border-color)", borderRadius: "4px 4px 0 0" }} />
                          <p style={{ color: "var(--text-muted)", fontSize: "9px", margin: 0, textAlign: "center" }}>{m.month.split(" ")[0]}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button onClick={fetchInsights} style={{ padding: "10px", background: "var(--bg-secondary)", border: "1px solid var(--border-color)", color: "var(--text-muted)", borderRadius: "8px", cursor: "pointer", fontSize: "12px" }}>🔄 Refresh</button>
              </div>
            )}
          </div>
        )}

        {/* KYC TAB */}
        {tab === "KYC" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>🔐 Identity Verification</h2>
            {(bvnVerified || ninVerified) ? (
              <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.35)", borderRadius: "12px", padding: "24px", textAlign: "center" }}>
                <p style={{ fontSize: "40px", margin: "0 0 12px" }}>✅</p>
                <p style={{ color: "#4338ca", fontWeight: "700", fontSize: "18px", margin: "0 0 8px" }}>BVN Verified</p>
                <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>Your identity has been verified. You have access to higher transaction limits.</p>
                <div style={{ marginTop: "16px", background: "var(--bg-card)", borderRadius: "10px", padding: "16px" }}>
                  <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "13px", margin: "0 0 8px" }}>Your Limits</p>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>Daily Funding</p>
                    <p style={{ color: "var(--text-secondary)", fontWeight: "700", fontSize: "13px", margin: 0 }}>₦500,000</p>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>Daily Transfers</p>
                    <p style={{ color: "var(--text-secondary)", fontWeight: "700", fontSize: "13px", margin: 0 }}>₦200,000</p>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px", marginBottom: "16px" }}>
                  <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "15px", margin: "0 0 8px" }}>Why verify your BVN?</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {[["💰", "Daily funding limit", "₦50,000 → ₦500,000"], ["📤", "Daily transfer limit", "₦20,000 → ₦200,000"], ["🔒", "Account security", "Extra protection on your wallet"]].map(([icon, label, value]) => (
                      <div key={label} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <p style={{ fontSize: "20px", margin: 0 }}>{icon}</p>
                        <div>
                          <p style={{ color: "var(--text-primary)", fontSize: "13px", fontWeight: "600", margin: "0 0 2px" }}>{label}</p>
                          <p style={{ color: "var(--text-secondary)", fontSize: "12px", margin: 0 }}>{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
                  <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                    {["bvn", "nin"].map(method => (
                      <button key={method} onClick={() => setKycMethod(method)} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: `2px solid ${kycMethod === method ? "#818cf8" : "var(--border-color)"}`, background: kycMethod === method ? "rgba(99,102,241,0.10)" : "var(--bg-secondary)", color: kycMethod === method ? "var(--text-primary)" : "var(--text-muted)", fontWeight: "700", cursor: "pointer", fontSize: "13px", textTransform: "uppercase" }}>{method}</button>
                    ))}
                  </div>
                  {kycMethod === "bvn" ? (
                    <div>
                      <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 12px" }}>Your BVN is an 11-digit number. Dial *565*0# on your registered phone to get it.</p>
                      <input placeholder="Enter your 11-digit BVN" type="number" value={bvnInput} onChange={e => setBvnInput(e.target.value)} maxLength={11} style={{ width: "100%", padding: "12px 14px", background: "var(--bg-input)", border: "1px solid var(--border-color)", borderRadius: "10px", color: "var(--text-primary)", fontSize: "15px", marginBottom: "12px", boxSizing: "border-box", letterSpacing: "2px" }} />
                      <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 16px" }}>🔒 Your BVN is encrypted and never stored. It is only used for identity verification.</p>
                      <button onClick={verifyBvn} disabled={bvnLoading || bvnInput.length !== 11} style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#ffffff", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px", opacity: bvnInput.length !== 11 ? 0.6 : 1 }}>
                        {bvnLoading ? "Verifying..." : "Verify BVN"}
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 12px" }}>Your NIN is an 11-digit number. Dial *346# to get it or check your NIN slip.</p>
                      <input placeholder="Enter your 11-digit NIN" type="number" value={ninInput} onChange={e => setNinInput(e.target.value)} maxLength={11} style={{ width: "100%", padding: "12px 14px", background: "var(--bg-input)", border: "1px solid var(--border-color)", borderRadius: "10px", color: "var(--text-primary)", fontSize: "15px", marginBottom: "12px", boxSizing: "border-box", letterSpacing: "2px" }} />
                      <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: "0 0 16px" }}>🔒 Your NIN is encrypted and never stored. It is only used for identity verification.</p>
                      <button onClick={verifyNin} disabled={ninLoading || ninInput.length !== 11} style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg, #6366f1, #4f46e5)", color: "#ffffff", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px", opacity: ninInput.length !== 11 ? 0.6 : 1 }}>
                        {ninLoading ? "Verifying..." : "Verify NIN"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* AIRTIME TAB */}
        {tab === "Airtime" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Buy Airtime</h2>
        <div style={{ background: "rgba(255,194,26,0.10)", border: "1px solid var(--brand-yellow)", borderRadius: "12px", padding: "16px", marginBottom: "16px", textAlign: "center" }}>
          <p style={{ fontSize: "24px", margin: "0 0 8px" }}>🔧</p>
          <p style={{ color: "var(--cta-color)", fontWeight: "700", margin: "0 0 4px" }}>Coming Soon</p>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>This service is being activated. Check back soon!</p>
        </div>

            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px", marginBottom: "16px" }}>
                {["MTN", "Airtel", "Glo", "9mobile"].map(n => (
                  <button key={n} onClick={() => setAirtimeForm({...airtimeForm, network: n})} style={{ padding: "12px", borderRadius: "10px", border: `2px solid ${airtimeForm.network === n ? "var(--brand-yellow)" : "var(--border-color)"}`, background: airtimeForm.network === n ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: airtimeForm.network === n ? "var(--cta-color)" : "var(--text-muted)", fontWeight: "700", cursor: "pointer" }}>{n}</button>
                ))}
              </div>
              <input placeholder="Phone number (e.g. 08012345678)" value={airtimeForm.phone} onChange={e => setAirtimeForm({...airtimeForm, phone: e.target.value})} style={inp} />
              <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
                {[100, 200, 500, 1000].map(a => (
                  <button key={a} onClick={() => setAirtimeForm({...airtimeForm, amount: String(a)})} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${airtimeForm.amount === String(a) ? "var(--brand-yellow)" : "var(--border-color)"}`, background: airtimeForm.amount === String(a) ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: airtimeForm.amount === String(a) ? "var(--cta-color)" : "var(--text-muted)", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>₦{a}</button>
                ))}
              </div>
              <input placeholder="Or enter custom amount" type="number" value={airtimeForm.amount} onChange={e => setAirtimeForm({...airtimeForm, amount: e.target.value})} style={inp} />
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 16px" }}>Available: ₦{(dashboard?.balance || 0).toLocaleString()}</p>
              <button onClick={() => requirePin(buyAirtime)} disabled={airtimeLoading} style={{ width: "100%", padding: "14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px" }}>
                {airtimeLoading ? "Processing..." : `Buy ₦${Number(airtimeForm.amount || 0).toLocaleString()} Airtime`}
              </button>
            </div>
          </div>
        )}

        {/* DATA TAB */}
        {tab === "Data" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Buy Data Bundle</h2>
        <div style={{ background: "rgba(255,194,26,0.10)", border: "1px solid var(--brand-yellow)", borderRadius: "12px", padding: "16px", marginBottom: "16px", textAlign: "center" }}>
          <p style={{ fontSize: "24px", margin: "0 0 8px" }}>🔧</p>
          <p style={{ color: "var(--cta-color)", fontWeight: "700", margin: "0 0 4px" }}>Coming Soon</p>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>This service is being activated. Check back soon!</p>
        </div>

            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "10px", marginBottom: "16px" }}>
                {["MTN", "Airtel", "Glo", "9mobile"].map(n => (
                  <button key={n} onClick={() => { setDataForm({...dataForm, network: n, planId: "", planName: "", amount: ""}); fetchDataPlans(n); }}
                    style={{ padding: "12px", borderRadius: "10px", border: `2px solid ${dataForm.network === n ? "var(--brand-yellow)" : "var(--border-color)"}`, background: dataForm.network === n ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: dataForm.network === n ? "var(--cta-color)" : "var(--text-muted)", fontWeight: "700", cursor: "pointer" }}>{n}</button>
                ))}
              </div>
              <input placeholder="Phone number (e.g. 08012345678)" value={dataForm.phone} onChange={e => setDataForm({...dataForm, phone: e.target.value})} style={inp} />
              {dataPlansLoading && <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Loading plans...</p>}
              {dataPlans.length > 0 && (
                <div style={{ maxHeight: "200px", overflowY: "auto", marginBottom: "12px", border: "1px solid var(--border-color)", borderRadius: "10px" }}>
                  {dataPlans.map((plan, i) => (
                    <div key={i} onClick={() => setDataForm({...dataForm, planId: plan.id || plan.code || String(i), planName: plan.name || plan.description, amount: String(plan.price || plan.amount)})}
                      style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-light)", cursor: "pointer", background: dataForm.planId === (plan.id || plan.code || String(i)) ? "rgba(255,194,26,0.10)" : "transparent", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: dataForm.planId === (plan.id || plan.code || String(i)) ? "#765000" : "var(--text-primary)", fontSize: "13px" }}>{plan.name || plan.description}</span>
                      <span style={{ color: "var(--text-secondary)", fontWeight: "700", fontSize: "13px" }}>₦{(plan.price || plan.amount || 0).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
              {dataForm.planName && (
                <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.35)", borderRadius: "8px", padding: "10px 14px", marginBottom: "12px" }}>
                  <p style={{ color: "var(--text-secondary)", margin: 0, fontSize: "13px" }}>Selected: <strong>{dataForm.planName}</strong> — ₦{Number(dataForm.amount || 0).toLocaleString()}</p>
                </div>
              )}
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 16px" }}>Available: ₦{(dashboard?.balance || 0).toLocaleString()}</p>
              <button onClick={() => requirePin(buyData)} disabled={dataLoading || !dataForm.planId} style={{ width: "100%", padding: "14px", background: dataForm.planId ? "var(--cta-primary)" : "var(--border-color)", color: dataForm.planId ? "#ffffff" : "var(--text-muted)", border: "none", borderRadius: "10px", cursor: dataForm.planId ? "pointer" : "not-allowed", fontWeight: "700", fontSize: "15px" }}>
                {dataLoading ? "Processing..." : dataForm.planName ? `Buy ${dataForm.planName}` : "Select a plan"}
              </button>
            </div>
          </div>
        )}

        {/* ELECTRICITY TAB */}
        {tab === "Electricity" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>⚡ Electricity Payment</h2>
        <div style={{ background: "rgba(255,194,26,0.10)", border: "1px solid var(--brand-yellow)", borderRadius: "12px", padding: "16px", marginBottom: "16px", textAlign: "center" }}>
          <p style={{ fontSize: "24px", margin: "0 0 8px" }}>🔧</p>
          <p style={{ color: "var(--cta-color)", fontWeight: "700", margin: "0 0 4px" }}>Coming Soon</p>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>This service is being activated. Check back soon!</p>
        </div>

            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "12px" }}>Select Distribution Company</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px", marginBottom: "16px", width: "100%" }}>
                {["IKEDC", "EKEDC", "AEDC", "PHEDC", "KAEDCO", "IBEDC", "KEDCO", "EEDC"].map(d => (
                  <button key={d} onClick={() => { setElecForm({...elecForm, disco: d}); setElecVerified(false); }}
                    style={{ padding: "10px 6px", borderRadius: "8px", border: `2px solid ${elecForm.disco === d ? "var(--brand-yellow)" : "var(--border-color)"}`, background: elecForm.disco === d ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: elecForm.disco === d ? "var(--cta-color)" : "var(--text-muted)", fontWeight: "700", cursor: "pointer", fontSize: "11px", textAlign: "center", width: "100%" }}>{d}</button>
                ))}
              </div>
              <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
                {["prepaid", "postpaid"].map(t => (
                  <button key={t} onClick={() => setElecForm({...elecForm, meterType: t, customerName: ""})} style={{ flex: 1, padding: "10px", borderRadius: "8px", border: `2px solid ${elecForm.meterType === t ? "var(--brand-yellow)" : "var(--border-color)"}`, background: elecForm.meterType === t ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: elecForm.meterType === t ? "var(--cta-color)" : "var(--text-muted)", fontWeight: "700", cursor: "pointer", textTransform: "capitalize" }}>{t}</button>
                ))}
              </div>
              <input placeholder="Meter number" value={elecForm.meterNumber} onChange={e => { setElecForm({...elecForm, meterNumber: e.target.value}); setElecVerified(false); }} style={inp} />
              {!elecVerified ? (
                <button onClick={verifyMeter} disabled={elecVerifying} style={{ width: "100%", padding: "12px", background: "var(--bg-secondary)", border: "1px solid var(--brand-yellow)", color: "var(--text-primary)", borderRadius: "10px", cursor: "pointer", fontWeight: "700", marginBottom: "12px" }}>
                  {elecVerifying ? "Verifying..." : "Verify Meter"}
                </button>
              ) : (
                <div style={{ background: "rgba(34,197,94,0.10)", border: "1px solid rgba(34,197,94,0.35)", borderRadius: "8px", padding: "10px 14px", marginBottom: "12px" }}>
                  <p style={{ color: "var(--text-secondary)", margin: 0, fontSize: "13px" }}>✅ Verified: <strong>{elecForm.customerName}</strong></p>
                </div>
              )}
              <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
                {[500, 1000, 2000, 5000].map(a => (
                  <button key={a} onClick={() => setElecForm({...elecForm, amount: String(a)})} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${elecForm.amount === String(a) ? "var(--brand-yellow)" : "var(--border-color)"}`, background: elecForm.amount === String(a) ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: elecForm.amount === String(a) ? "var(--cta-color)" : "var(--text-muted)", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>₦{a.toLocaleString()}</button>
                ))}
              </div>
              <input placeholder="Or enter custom amount (min N500)" type="number" value={elecForm.amount} onChange={e => setElecForm({...elecForm, amount: e.target.value})} style={inp} />
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 16px" }}>Available: ₦{(dashboard?.balance || 0).toLocaleString()}</p>
              <button onClick={() => requirePin(payElectricity)} disabled={elecLoading || !elecVerified} style={{ width: "100%", padding: "14px", background: elecVerified ? "var(--cta-primary)" : "var(--border-color)", color: elecVerified ? "#ffffff" : "var(--text-muted)", border: "none", borderRadius: "10px", cursor: elecVerified ? "pointer" : "not-allowed", fontWeight: "700", fontSize: "15px" }}>
                {elecLoading ? "Processing..." : `Pay ₦${Number(elecForm.amount || 0).toLocaleString()} Electricity`}
              </button>
            </div>
          </div>
        )}

        {/* CABLE TV TAB */}
        {tab === "Cable TV" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>📺 Cable TV Subscription</h2>
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "12px" }}>Select Provider</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginBottom: "16px" }}>
                {["DSTV", "GOTV", "STARTIMES"].map(p => (
                  <button key={p} onClick={() => { setCtvForm({...ctvForm, provider: p, planId: "", planName: "", amount: "", customerName: ""}); setCtvVerified(false); fetchCtvPlans(p); }}
                    style={{ padding: "12px 6px", borderRadius: "8px", border: `2px solid ${ctvForm.provider === p ? "var(--brand-yellow)" : "var(--border-color)"}`, background: ctvForm.provider === p ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: ctvForm.provider === p ? "var(--cta-color)" : "var(--text-muted)", fontWeight: "700", cursor: "pointer", fontSize: "12px", textAlign: "center" }}>{p}</button>
                ))}
              </div>
              <input placeholder="Smartcard / IUC number" value={ctvForm.smartcardNumber} onChange={e => { setCtvForm({...ctvForm, smartcardNumber: e.target.value}); setCtvVerified(false); }} style={inp} />
              {!ctvVerified ? (
                <button onClick={verifySmartcard} disabled={ctvVerifying} style={{ width: "100%", padding: "12px", background: "var(--bg-secondary)", border: "1px solid var(--brand-yellow)", color: "var(--text-primary)", borderRadius: "10px", cursor: "pointer", fontWeight: "700", marginBottom: "12px" }}>
                  {ctvVerifying ? "Verifying..." : "Verify Smartcard"}
                </button>
              ) : (
                <div style={{ background: "rgba(34,197,94,0.10)", border: "1px solid rgba(34,197,94,0.35)", borderRadius: "8px", padding: "10px 14px", marginBottom: "12px" }}>
                  <p style={{ color: "var(--text-secondary)", margin: 0, fontSize: "13px" }}>✅ Verified: <strong>{ctvForm.customerName}</strong></p>
                </div>
              )}
              {ctvPlansLoading && <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Loading packages...</p>}
              {ctvPlans.length > 0 && (
                <div style={{ maxHeight: "200px", overflowY: "auto", marginBottom: "12px", border: "1px solid var(--border-color)", borderRadius: "10px" }}>
                  {ctvPlans.map((plan, i) => (
                    <div key={i} onClick={() => setCtvForm({...ctvForm, planId: plan.id || plan.code || String(i), planName: plan.name || plan.description, amount: String(plan.price || plan.amount)})}
                      style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-light)", cursor: "pointer", background: ctvForm.planId === (plan.id || plan.code || String(i)) ? "rgba(255,194,26,0.10)" : "transparent", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ color: ctvForm.planId === (plan.id || plan.code || String(i)) ? "#765000" : "var(--text-primary)", fontSize: "13px" }}>{plan.name || plan.description}</span>
                      <span style={{ color: "var(--text-secondary)", fontWeight: "700", fontSize: "13px" }}>₦{(plan.price || plan.amount || 0).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
              {ctvForm.planName && (
                <div style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.35)", borderRadius: "8px", padding: "10px 14px", marginBottom: "12px" }}>
                  <p style={{ color: "var(--text-secondary)", margin: 0, fontSize: "13px" }}>Selected: <strong>{ctvForm.planName}</strong> — ₦{Number(ctvForm.amount || 0).toLocaleString()}</p>
                </div>
              )}
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 16px" }}>Available: ₦{(dashboard?.balance || 0).toLocaleString()}</p>
              <button onClick={() => requirePin(payCableTV)} disabled={ctvLoading || !ctvVerified || !ctvForm.planId} style={{ width: "100%", padding: "14px", background: (ctvVerified && ctvForm.planId) ? "var(--cta-primary)" : "var(--border-color)", color: (ctvVerified && ctvForm.planId) ? "#ffffff" : "var(--text-muted)", border: "none", borderRadius: "10px", cursor: (ctvVerified && ctvForm.planId) ? "pointer" : "not-allowed", fontWeight: "700", fontSize: "15px" }}>
                {ctvLoading ? "Processing..." : ctvForm.planName ? `Subscribe — ₦${Number(ctvForm.amount || 0).toLocaleString()}` : "Select a package"}
              </button>
            </div>
          </div>
        )}

        {/* BETTING TAB */}
        {tab === "Betting" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>🎯 Fund Betting Wallet</h2>
        <div style={{ background: "rgba(255,194,26,0.10)", border: "1px solid var(--brand-yellow)", borderRadius: "12px", padding: "16px", marginBottom: "16px", textAlign: "center" }}>
          <p style={{ fontSize: "24px", margin: "0 0 8px" }}>🔧</p>
          <p style={{ color: "var(--cta-color)", fontWeight: "700", margin: "0 0 4px" }}>Coming Soon</p>
          <p style={{ color: "var(--text-muted)", fontSize: "13px", margin: 0 }}>This service is being activated. Check back soon!</p>
        </div>

            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "20px" }}>
              <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "12px" }}>Select Platform</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginBottom: "16px" }}>
                {[{ id: "bet9ja", name: "Bet9ja", icon: "🎯" }, { id: "sportybet", name: "SportyBet", icon: "⚽" }, { id: "1xbet", name: "1xBet", icon: "🏆" }].map(p => (
                  <button key={p.id} onClick={() => setBetForm({...betForm, platform: p.id})}
                    style={{ padding: "12px 6px", borderRadius: "8px", border: `2px solid ${betForm.platform === p.id ? "var(--brand-yellow)" : "var(--border-color)"}`, background: betForm.platform === p.id ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: betForm.platform === p.id ? "var(--cta-color)" : "var(--text-muted)", fontWeight: "700", cursor: "pointer", fontSize: "11px", textAlign: "center" }}>{p.icon} {p.name}</button>
                ))}
              </div>
              <input placeholder="Your Betting User ID / Username" value={betForm.bettingId} onChange={e => setBetForm({...betForm, bettingId: e.target.value})} style={inp} />
              <div style={{ display: "flex", gap: "8px", marginBottom: "12px", flexWrap: "wrap" }}>
                {[500, 1000, 2000, 5000].map(a => (
                  <button key={a} onClick={() => setBetForm({...betForm, amount: String(a)})} style={{ padding: "8px 16px", borderRadius: "8px", border: `1px solid ${betForm.amount === String(a) ? "var(--brand-yellow)" : "var(--border-color)"}`, background: betForm.amount === String(a) ? "rgba(255,194,26,0.10)" : "var(--bg-secondary)", color: betForm.amount === String(a) ? "var(--cta-color)" : "var(--text-muted)", cursor: "pointer", fontWeight: "600", fontSize: "13px" }}>N{a.toLocaleString()}</button>
                ))}
              </div>
              <input placeholder="Or enter custom amount (min N100)" type="number" value={betForm.amount} onChange={e => setBetForm({...betForm, amount: e.target.value})} style={inp} />
              <p style={{ color: "var(--text-muted)", fontSize: "12px", margin: "0 0 16px" }}>Available: N{(dashboard?.balance || 0).toLocaleString()}</p>
              <button onClick={() => requirePin(fundBetting)} disabled={betLoading} style={{ width: "100%", padding: "14px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "15px" }}>
                {betLoading ? "Processing..." : `Fund N${Number(betForm.amount || 0).toLocaleString()} to ${betForm.platform || "Betting"} Wallet`}
              </button>
            </div>
          </div>
        )}

        {/* HISTORY TAB */}
        {tab === "History" && (
          <div>
            <h2 style={{ color: "var(--text-primary)", marginBottom: "16px" }}>Transaction History</h2>
            <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "16px" }}>
              {(dashboard?.recentTransactions || []).length === 0 ? (
                <EmptyState icon="💳" title="No transactions yet" subtitle="Fund your wallet to get started" action="Add Money" onAction={() => setTab('Add Money')} />
              ) : (
                dashboard.recentTransactions.map((tx, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--border-light)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "36px", height: "36px", borderRadius: "50%", background: tx.type === "credit" ? "rgba(34,197,94,0.10)" : "rgba(239,68,68,0.10)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                        {tx.type === "credit" ? "⬇️" : "⬆️"}
                      </div>
                      <div>
                        <p style={{ color: "var(--text-primary)", fontSize: "13px", fontWeight: "600", margin: "0 0 2px" }}>{tx.description}</p>
                        <p style={{ color: "var(--text-muted)", fontSize: "11px", margin: 0 }}>{new Date(tx.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <p style={{ color: tx.type === "credit" ? "#34d399" : "#f87171", fontWeight: "800", fontSize: "15px", margin: 0 }}>
                      {tx.type === "credit" ? "+" : "-"}₦{tx.amount?.toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>

      {pinModal.open && (
        <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:"16px" }}>
          <div style={{ background:"var(--bg-card)",border:"1px solid var(--border-color)",borderRadius:"16px",padding:"28px 24px",width:"100%",maxWidth:"320px",textAlign:"center" }}>
            <div style={{ fontSize:"44px",marginBottom:"8px" }}>🔐</div>
            <h3 style={{ color:"var(--text-primary)",marginBottom:"6px",fontSize:"18px",fontWeight:"800" }}>Enter Wallet PIN</h3>
            <p style={{ color:"var(--text-muted)",fontSize:"13px",marginBottom:"20px" }}>Enter your 4-digit PIN to confirm this transaction</p>
            <div style={{ position:"relative",marginBottom:"8px" }}>
              <input type={showPinInputEye ? "text" : "password"} maxLength={4} placeholder="● ● ● ●" value={pinInput} onChange={e => { setPinInput(e.target.value.replace(/[^0-9]/g,"")); setPinError(""); }} style={{ ...inp,textAlign:"center",fontSize:"24px",letterSpacing:"8px",paddingRight:"44px" }} autoFocus />
              <button onClick={() => setShowPinInputEye(v => !v)} style={{ position:"absolute",right:"12px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",fontSize:"18px" }}>
                {showPinInputEye ? "🙈" : "👁️"}
              </button>
            </div>
            {pinError && <p style={{ color:"#f87171",fontSize:"12px",marginBottom:"8px",fontWeight:"600" }}>{pinError}</p>}
            <button onClick={confirmPin} disabled={pinLoading||pinInput.length!==4} style={{ width:"100%",padding:"12px",background:pinInput.length===4&&!pinLoading?"var(--cta-primary)":"var(--bg-secondary)",color:pinInput.length===4&&!pinLoading?"#ffffff":"var(--text-muted)",border:"none",borderRadius:"10px",cursor:pinInput.length===4&&!pinLoading?"pointer":"not-allowed",fontWeight:"700",marginBottom:"10px",transition:"background 0.2s" }}>
              {pinLoading ? "Verifying..." : "Confirm"}
            </button>
            <button onClick={requestPinReset} style={{ background:"none",border:"none",color:"#3b82f6",cursor:"pointer",fontSize:"13px",marginBottom:"10px",display:"block",width:"100%" }}>Forgot Wallet PIN?</button>
            <button onClick={() => { setPinModal({ open:false,onSuccess:null }); setShowPinInputEye(false); }} style={{ background:"none",border:"none",color:"var(--text-muted)",cursor:"pointer",fontSize:"13px" }}>Cancel</button>
          </div>
        </div>
      )}

      {tab === "Saved" && <BeneficiariesTab API={API} headers={headers} withdrawForm={withdrawForm} setWithdrawForm={setWithdrawForm} setTab={setTab} />}
        {tab === "Recurring" && <RecurringTab API={API} headers={headers} />}
        {tab === "QR" && <QRTab API={API} headers={headers} />}
        {tab === "Ajo" && <AjoTab API={API} headers={headers} requirePin={requirePin} />}
        {tab === "Cashback" && <CashbackTab API={API} headers={headers} onRedeem={fetchDashboard} />}

      {showSetPin && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
          <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "32px 24px", width: "300px", textAlign: "center" }}>
            <h3 style={{ color: "var(--text-primary)", marginBottom: "8px" }}>Set Wallet PIN</h3>
            <p style={{ color: "var(--text-muted)", fontSize: "13px", marginBottom: "20px" }}>Create a 4-digit PIN to secure your wallet</p>
            <input type="password" inputMode="numeric" autoComplete="new-password" maxLength={4} placeholder="Enter 4-digit PIN" value={newPin} onChange={e => setNewPin(e.target.value.replace(/[^0-9]/g, ""))}
              style={{ ...inp, textAlign: "center", fontSize: "24px", letterSpacing: "8px", marginBottom: "12px" }} />
            <input type="password" inputMode="numeric" autoComplete="new-password" maxLength={4} placeholder="Confirm 4-digit PIN" value={confirmNewPin} onChange={e => setConfirmNewPin(e.target.value.replace(/[^0-9]/g, ""))}
              style={{ ...inp, textAlign: "center", fontSize: "24px", letterSpacing: "8px", marginBottom: "16px", borderColor: confirmNewPin.length === 4 ? (confirmNewPin === newPin ? "#22c55e" : "#ef4444") : undefined }} />
            <button onClick={setWalletPin} style={{ width: "100%", padding: "12px", background: "var(--cta-primary)", color: "#171717", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", marginBottom: "10px" }}>
              Set PIN
            </button>
            <button onClick={() => setShowSetPin(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", fontSize: "13px" }}>Cancel</button>
          </div>
        </div>
      )}

      {showChangePin && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:"16px"}}>
          <div style={{background:"var(--bg-card)",border:"1px solid var(--border-color)",borderRadius:"16px",padding:"24px",width:"100%",maxWidth:"340px"}}>
            <h3 style={{marginBottom:"6px",fontSize:"18px",color:"var(--text-primary)"}}>🔐 Change Wallet PIN</h3>
            <p style={{color:"var(--text-muted)",fontSize:"13px",marginBottom:"20px"}}>Enter your current PIN, then set a new one.</p>
            <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>Current PIN</label>
            <div style={{position:"relative",marginBottom:"16px"}}>
              <input type={showOldPin ? "text" : "password"} maxLength={4} placeholder="● ● ● ●" value={oldPin} onChange={e=>setOldPin(e.target.value.replace(/\D/g,''))} style={{...inp,textAlign:"center",fontSize:"22px",letterSpacing:"8px",paddingRight:"44px"}} />
              <button onClick={()=>setShowOldPin(v=>!v)} style={{position:"absolute",right:"12px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",fontSize:"16px"}}>{showOldPin ? "🙈" : "👁️"}</button>
            </div>
            <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>New PIN</label>
            <div style={{position:"relative",marginBottom:"16px"}}>
              <input type={showNewPin ? "text" : "password"} maxLength={4} placeholder="● ● ● ●" value={changePin} onChange={e=>setChangePin(e.target.value.replace(/\D/g,''))} style={{...inp,textAlign:"center",fontSize:"22px",letterSpacing:"8px",paddingRight:"44px"}} />
              <button onClick={()=>setShowNewPin(v=>!v)} style={{position:"absolute",right:"12px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",fontSize:"16px"}}>{showNewPin ? "🙈" : "👁️"}</button>
            </div>
            <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>Confirm New PIN</label>
            <div style={{position:"relative",marginBottom:"8px"}}>
              <input type={showConfirmPin ? "text" : "password"} maxLength={4} placeholder="● ● ● ●" value={confirmChangePin} onChange={e=>setConfirmChangePin(e.target.value.replace(/\D/g,''))} style={{...inp,textAlign:"center",fontSize:"22px",letterSpacing:"8px",paddingRight:"44px",borderColor:confirmChangePin.length===4?(confirmChangePin===changePin?"#22c55e":"#ef4444"):undefined}} />
              <button onClick={()=>setShowConfirmPin(v=>!v)} style={{position:"absolute",right:"12px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",fontSize:"16px"}}>{showConfirmPin ? "🙈" : "👁️"}</button>
            </div>
            {confirmChangePin.length === 4 && (
              <p style={{fontSize:"12px",fontWeight:"600",marginBottom:"16px",color:confirmChangePin===changePin?"#15803d":"#dc2626"}}>
                {confirmChangePin===changePin ? "✅ PINs match" : "❌ PINs do not match"}
              </p>
            )}
            <button onClick={changeWalletPin} disabled={changeLoading||confirmChangePin!==changePin||changePin.length!==4} style={{width:"100%",padding:"12px",border:"none",borderRadius:"10px",background:(confirmChangePin===changePin&&changePin.length===4&&!changeLoading)?"var(--cta-primary)":"var(--bg-secondary)",color:(confirmChangePin===changePin&&changePin.length===4&&!changeLoading)?"#ffffff":"var(--text-muted)",fontWeight:"700",cursor:(confirmChangePin===changePin&&changePin.length===4&&!changeLoading)?"pointer":"not-allowed",transition:"background 0.2s"}}>
              {changeLoading ? "Updating..." : "Change PIN"}
            </button>
            <button onClick={()=>{setShowChangePin(false);setOldPin("");setChangePin("");setConfirmChangePin("");}} style={{marginTop:"10px",width:"100%",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",fontSize:"14px"}}>
              Cancel
            </button>
          </div>
        </div>

      )}

      
      {showForgotPin && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:"16px"}}>
          <div style={{background:"var(--bg-card)",border:"1px solid var(--border-color)",borderRadius:"16px",padding:"24px",width:"100%",maxWidth:"360px"}}>
            <div style={{textAlign:"center",marginBottom:"16px"}}>
              <div style={{fontSize:"40px",marginBottom:"8px"}}>🔑</div>
              <h3 style={{margin:"0 0 6px",color:"var(--text-primary)",fontSize:"18px",fontWeight:"800"}}>Reset Wallet PIN</h3>
              <p style={{fontSize:"13px",color:"var(--text-muted)",margin:0}}>Enter the OTP sent to your phone, then set a new PIN.</p>
            </div>
            <div style={{textAlign:"center",marginBottom:"12px",color:otpTimer>0?"var(--text-primary)":"#dc2626",fontWeight:"700",fontSize:"13px"}}>
              {otpTimer > 0 ? `⏱ OTP expires in ${formatOtpTime()}` : "OTP expired. Tap Resend Code."}
            </div>
            <button onClick={requestPinReset} disabled={otpTimer>0} style={{width:"100%",padding:"10px",marginBottom:"16px",borderRadius:"8px",border:"1px solid var(--border-color)",background:"transparent",color:otpTimer>0?"var(--text-muted)":"var(--text-primary)",cursor:otpTimer>0?"not-allowed":"pointer",fontWeight:"600",fontSize:"13px",opacity:otpTimer>0?0.5:1}}>Resend Code</button>
            <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>SMS OTP</label>
            <input type="text" placeholder="Enter OTP" value={resetOtp} onChange={e=>setResetOtp(e.target.value)} style={{...inp,marginBottom:"14px"}} />
            <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>New PIN</label>
            <div style={{position:"relative",marginBottom:"14px"}}>
              <input type={showResetPinEye?"text":"password"} maxLength={4} placeholder="● ● ● ●" value={resetPin} onChange={e=>setResetPin(e.target.value.replace(/[^0-9]/g,""))} style={{...inp,textAlign:"center",fontSize:"22px",letterSpacing:"8px",paddingRight:"44px"}} />
              <button onClick={()=>setShowResetPinEye(v=>!v)} style={{position:"absolute",right:"12px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",fontSize:"18px"}}>{showResetPinEye?"��":"👁️"}</button>
            </div>
            <label style={{fontSize:"12px",color:"var(--text-muted)",fontWeight:"600",display:"block",marginBottom:"6px"}}>Confirm New PIN</label>
            <div style={{position:"relative",marginBottom:"8px"}}>
              <input type={showConfirmResetPinEye?"text":"password"} maxLength={4} placeholder="● ● ● ●" value={confirmResetPin} onChange={e=>setConfirmResetPin(e.target.value.replace(/[^0-9]/g,""))} style={{...inp,textAlign:"center",fontSize:"22px",letterSpacing:"8px",paddingRight:"44px",borderColor:confirmResetPin.length===4?(confirmResetPin===resetPin?"#22c55e":"#ef4444"):undefined}} />
              <button onClick={()=>setShowConfirmResetPinEye(v=>!v)} style={{position:"absolute",right:"12px",top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",fontSize:"18px"}}>{showConfirmResetPinEye?"🙈":"👁️"}</button>
            </div>
            {confirmResetPin.length===4 && (
              <p style={{fontSize:"12px",fontWeight:"600",marginBottom:"14px",color:confirmResetPin===resetPin?"#22c55e":"#ef4444"}}>
                {confirmResetPin===resetPin?"✅ PINs match":"❌ PINs do not match"}
              </p>
            )}
            <button onClick={resetWalletPin} disabled={resetLoading||resetPin.length!==4||confirmResetPin!==resetPin||!resetOtp} style={{width:"100%",padding:"12px",border:"none",borderRadius:"10px",background:(resetPin.length===4&&confirmResetPin===resetPin&&resetOtp&&!resetLoading)?"linear-gradient(135deg,#6366f1,#4f46e5)":"var(--bg-secondary)",color:(resetPin.length===4&&confirmResetPin===resetPin&&resetOtp&&!resetLoading)?"#ffffff":"var(--text-muted)",fontWeight:"700",cursor:(resetPin.length===4&&confirmResetPin===resetPin&&resetOtp&&!resetLoading)?"pointer":"not-allowed",transition:"background 0.2s"}}>
              {resetLoading?"Resetting...":"Reset PIN"}
            </button>
            <button onClick={()=>{setShowForgotPin(false);setResetOtp("");setResetPin("");setConfirmResetPin("");setShowResetPinEye(false);setShowConfirmResetPinEye(false);}} style={{width:"100%",marginTop:"10px",background:"none",border:"none",cursor:"pointer",color:"var(--text-muted)",fontSize:"13px"}}>Cancel</button>
          </div>
        </div>
      )}


    </>
  );
}
