import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import apiClient from "../lib/apiClient";

const departments = [
  { label: "Police", value: "Police" },
  { label: "Municipal", value: "Municipal" },
  { label: "Electricity", value: "Electricity" },
  { label: "Water", value: "Water" },
];

const OTP_LENGTH = 6;
const OTP_DURATION = 300;

const DeptAdminLogin = () => {
  const [step, setStep] = useState("identify");
  const [department, setDepartment] = useState("");
  const [officialId, setOfficialId] = useState("");

  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [formError, setFormError] = useState("");
  const [otpError, setOtpError] = useState("");

  const [otpValues, setOtpValues] = useState(Array(OTP_LENGTH).fill(""));
  const [timeLeft, setTimeLeft] = useState(OTP_DURATION);
  const [canResend, setCanResend] = useState(false);

  const otpRefs = useRef([]);
  const timerRef = useRef(null);

  const navigate = useNavigate();
  const { toast } = useToast();

  /* ---------------- AUTO REDIRECT IF ALREADY LOGGED IN ---------------- */

  useEffect(() => {
    const token = localStorage.getItem("civilens_auth_token");
    const admin = localStorage.getItem("civilens_admin");

    if (token && admin) {
      navigate("/dept-admin-dashboard", { replace: true });
    }
  }, [navigate]);

  /* ---------------- TIMER ---------------- */

  useEffect(() => {
    if (step !== "otp" || canResend) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [step, canResend]);

  useEffect(() => {
    if (step === "otp") {
      setOtpValues(Array(OTP_LENGTH).fill(""));
      setOtpError("");
      setTimeLeft(OTP_DURATION);
      setCanResend(false);
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  const formatTime = (seconds) => {
    const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
    const secs = String(seconds % 60).padStart(2, "0");
    return `${mins}:${secs}`;
  };

  /* ---------------- SEND OTP ---------------- */

  const handleSendOtp = async (e) => {
    e.preventDefault();

    if (!department || !officialId.trim()) {
      setFormError("Select department and enter Officer ID.");
      return;
    }

    try {
      setIsSendingOtp(true);
      setFormError("");

      await apiClient.post("/department-admin/officer/send-otp", {
        department,
        officerId: officialId.trim(),
      });

      toast({
        title: "OTP Sent",
        description: "OTP sent successfully.",
      });

      setStep("otp");
    } catch (error) {
      const message =
        error.response?.data?.message || "Failed to send OTP.";

      setFormError(message);

      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSendingOtp(false);
    }
  };

  /* ---------------- VERIFY OTP ---------------- */

  const handleVerify = async () => {
    const enteredOtp = otpValues.join("");

    if (enteredOtp.length !== OTP_LENGTH) {
      setOtpError("Enter complete 6-digit OTP.");
      return;
    }

    try {
      setIsVerifying(true);
      setOtpError("");

      const response = await apiClient.post(
        "/department-admin/officer/verify-otp",
        {
          department,
          officerId: officialId.trim(),
          otp: enteredOtp,
        }
      );

      console.log("VERIFY RESPONSE:", response.data);

      const { token, admin } = response.data;

      if (!token) {
        throw new Error("Token not received from server");
      }

      /* ----------- STORE TOKEN SAFELY ----------- */
      localStorage.setItem("civilens_auth_token", token);

      if (admin) {
        localStorage.setItem("civilens_admin", JSON.stringify(admin));
      }

      toast({
        title: "Verification Successful",
        description: "Redirecting to dashboard...",
      });

      /* ----------- FORCE NAVIGATION ----------- */
      setTimeout(() => {
        navigate("/dept-admin-dashboard", { replace: true });
      }, 500);

    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Invalid OTP.";

      setOtpError(message);

      toast({
        title: "Verification Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  /* ---------------- OTP INPUT ---------------- */

  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otpValues];
    newOtp[index] = value;
    setOtpValues(newOtp);

    if (value && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-3">
          <div className="mx-auto h-14 w-14 flex items-center justify-center rounded-2xl bg-primary/10">
            <ShieldCheck className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold">
            Officer Verification
          </h1>
        </div>

        {step === "identify" ? (
          <form onSubmit={handleSendOtp} className="space-y-5">
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={isSendingOtp}
              className="w-full border rounded-xl px-4 py-3"
            >
              <option value="">Choose Department</option>
              {departments.map((dept) => (
                <option key={dept.value} value={dept.value}>
                  {dept.label}
                </option>
              ))}
            </select>

            <input
              value={officialId}
              onChange={(e) =>
                setOfficialId(e.target.value.toUpperCase())
              }
              placeholder="Officer ID"
              disabled={isSendingOtp}
              className="w-full border rounded-xl px-4 py-3 uppercase"
            />

            {formError && (
              <p className="text-sm text-red-500">{formError}</p>
            )}

            <button
              type="submit"
              disabled={isSendingOtp}
              className="w-full bg-primary text-white rounded-xl py-3"
            >
              {isSendingOtp ? "Sending..." : "Send OTP"}
            </button>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="text-center text-sm">
              Time Left: {formatTime(timeLeft)}
            </div>

            <div className="flex gap-2">
              {otpValues.map((digit, index) => (
                <input
                  key={index}
                  type="text"
                  maxLength={1}
                  value={digit}
                  ref={(el) => (otpRefs.current[index] = el)}
                  onChange={(e) =>
                    handleOtpChange(e.target.value, index)
                  }
                  onKeyDown={(e) =>
                    handleOtpKeyDown(e, index)
                  }
                  className="w-full text-center border rounded-xl py-3"
                />
              ))}
            </div>

            {otpError && (
              <p className="text-sm text-red-500">{otpError}</p>
            )}

            <button
              onClick={handleVerify}
              disabled={isVerifying}
              className="w-full bg-primary text-white rounded-xl py-3"
            >
              {isVerifying ? "Verifying..." : "Verify OTP"}
            </button>

            <button
              onClick={() => setStep("identify")}
              className="text-sm text-gray-500"
            >
              ← Back
            </button>
          </div>
        )}

        <div className="text-center">
          <Link to="/" className="text-sm text-gray-500">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DeptAdminLogin;