import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  User,
  Phone,
  Mail,
  ArrowRight,
  ArrowLeft,
  Shield,
  CheckCircle2,
  Loader2,
  Eye,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import apiClient from "@/lib/apiClient";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
const STEPS = [
  "Basic Info",
  "Phone Verification",
  "Email Verification",
  "Create Password",
  "Submitted",
];
const Register = () => {
  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneOtp, setPhoneOtp] = useState(["", "", "", "", "", ""]);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [phoneSent, setPhoneSent] = useState(false);
  const [email, setEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState(["", "", "", "", "", ""]);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [accountPassword, setAccountPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sendingPhoneOtp, setSendingPhoneOtp] = useState(false);
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingPhone, setVerifyingPhone] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const [registrationId, setRegistrationId] = useState("");
  const [completingRegistration, setCompletingRegistration] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const phoneOtpRefs = useRef([]);
  const emailOtpRefs = useRef([]);
  const progress = ((step + 1) / STEPS.length) * 100;
  const phoneOtpValue = phoneOtp.join("");
  const emailOtpValue = emailOtp.join("");
  const isBasicInfoValid =
    fullName.trim().length >= 3 && EMAIL_REGEX.test(email);
  const isPasswordValid =
    PASSWORD_REGEX.test(accountPassword) && accountPassword === confirmPassword;
  const handleNameChange = (value) => {
    const sanitized = value.replace(/[^A-Za-z\s]/g, "");
    setFullName(sanitized);
    setErrorMessage("");
  };
  const handlePhoneChange = (value) => {
    const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
    setPhone(digitsOnly);
    setErrorMessage("");
  };
  const handleEmailChange = (value) => {
    setEmail(value.trim());
    setErrorMessage("");
  };
  const handlePasswordChange = (value) => {
    setAccountPassword(value);
    setErrorMessage("");
  };
  const handleConfirmPasswordChange = (value) => {
    setConfirmPassword(value);
    setErrorMessage("");
  };
  const handleOtpChange = (otpArr, setOtp, refs, idx, value) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otpArr];
    next[idx] = value.slice(-1);
    setOtp(next);
    if (value && idx < 5) refs.current[idx + 1]?.focus();
  };
  const handleOtpKeyDown = (refs, idx, e) => {
    if (e.key === "Backspace" && idx > 0 && !e.currentTarget.value) {
      refs.current[idx - 1]?.focus();
    }
  };
  const requestPhoneOtp = async () => {
    setErrorMessage("");
    setInfoMessage("");
    if (sendingPhoneOtp) return;
    if (!isBasicInfoValid) {
      setErrorMessage("Complete name and email before requesting OTP");
      return;
    }
    try {
      setSendingPhoneOtp(true);
      const { data } = await apiClient.post("/auth/send-mobile-otp", {
        name: fullName.trim(),
        email: email.toLowerCase(),
        phone
      });
      setRegistrationId(data.registrationId);
      setPhoneSent(true);
      setPhoneVerified(false);
      setPhoneOtp(["", "", "", "", "", ""]);
      setEmailSent(false);
      setEmailVerified(false);
      setEmailOtp(["", "", "", "", "", ""]);
      setInfoMessage("OTP sent to your mobile number");
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || "Failed to send phone OTP");
    } finally {
      setSendingPhoneOtp(false);
    }
  };

  const verifyPhoneOtp = async () => {
    if (!registrationId || phoneOtpValue.length < 6) return;
    setErrorMessage("");
    try {
      setVerifyingPhone(true);
      await apiClient.post("/auth/verify-phone-otp", {
        registrationId,
        otp: phoneOtpValue
      });
      setPhoneVerified(true);
      setEmailSent(true);
      setInfoMessage("Phone verified. Email OTP sent.");
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || "Invalid phone OTP");
    } finally {
      setVerifyingPhone(false);
    }
  };

  const requestEmailOtp = async () => {
    if (!registrationId || sendingEmailOtp) return;
    setErrorMessage("");
    try {
      setSendingEmailOtp(true);
      await apiClient.post("/auth/send-email-otp", {
        registrationId
      });
      setEmailSent(true);
      setInfoMessage("Email OTP sent");
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || "Failed to send email OTP");
    } finally {
      setSendingEmailOtp(false);
    }
  };

  const verifyEmailOtp = async () => {
    if (!registrationId || emailOtpValue.length < 6) return;
    setErrorMessage("");
    try {
      setVerifyingEmail(true);
      await apiClient.post("/auth/verify-email-otp", {
        registrationId,
        otp: emailOtpValue
      });
      setEmailVerified(true);
      setInfoMessage("Email verified successfully");
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || "Invalid email OTP");
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleCompleteRegistration = async () => {
    if (!registrationId) {
      setErrorMessage("Registration session expired. Please restart.");
      return;
    }
    if (!isPasswordValid) {
      setErrorMessage("Please ensure passwords match and meet requirements.");
      return;
    }
    setErrorMessage("");
    try {
      setCompletingRegistration(true);
      const response = await apiClient.post("/auth/register", {
        registrationId,
        password: accountPassword
      });
      setInfoMessage("Account created successfully");
      console.log("Registration success:", response.data);
      setStep(4);
    } catch (error) {
      console.error("Registration error:", error);
      setErrorMessage(error?.response?.data?.message || "Failed to create account");
    } finally {
      setCompletingRegistration(false);
    }
  };
  const nextStep = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prevStep = () => setStep((s) => Math.max(s - 1, 0));
  const canSendPhoneOtp =
    !phoneSent &&
    phone.length === 10 &&
    isBasicInfoValid;
  const canProceed = () => {
    if (step === 0) return isBasicInfoValid;
    if (step === 1) return phoneVerified;
    if (step === 2) return emailVerified;
    if (step === 3) return isPasswordValid;
    return false;
  };
  const slideVariants = {
    enter: { x: 60, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -60, opacity: 0 },
  };
  const renderOtpInputs = (otpArr, setOtp, refs) => (
    <div className="flex gap-2 justify-center mt-3">
      {otpArr.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) =>
            handleOtpChange(otpArr, setOtp, refs, i, e.target.value)
          }
          onKeyDown={(e) => handleOtpKeyDown(refs, i, e)}
          className="w-11 h-12 text-center text-lg font-semibold rounded-lg border border-border/60 bg-secondary/50 text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-all"
        />
      ))}
    </div>
  );
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-dark bg-grid px-4 py-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <span className="font-bold text-lg text-foreground">CiviLens</span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">
            Create your account
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {step < STEPS.length - 1
              ? `Step ${step + 1} of ${STEPS.length - 1} — ${STEPS[step]}`
              : "Registration complete"}
          </p>
        </div>

        {/* Progress */}
        <Progress value={progress} className="h-1.5 mb-6 bg-secondary/50" />

        {/* Card */}
        <div className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm min-h-[320px] flex flex-col">
          {(errorMessage || infoMessage) && (
            <div
              className={`mb-4 rounded-lg border px-3 py-2 text-sm ${
                errorMessage
                  ? "border-destructive/40 bg-destructive/10 text-destructive"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
              }`}
            >
              {errorMessage || infoMessage}
            </div>
          )}
          <AnimatePresence mode="wait">
            {/* Step 0: Full Name */}
            {step === 0 && (
              <motion.div
                key="name"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col"
              >
                <div className="flex-1 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-center mb-2 space-y-1">
                    <h2 className="text-lg font-semibold text-foreground">
                      Tell us about yourself
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Use your official name and a secure password
                    </p>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-foreground">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/3 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          placeholder="e.g. Rajesh Kumar"
                          value={fullName}
                          onChange={(e) => handleNameChange(e.target.value)}
                          className="pl-10 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-foreground">Email Address</Label>
                      <Input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => handleEmailChange(e.target.value)}
                        className="bg-secondary/50 border-border/50 text-foreground"
                      />
                    </div>
                    <div className="rounded-lg border border-border/40 bg-secondary/20 px-3 py-2 text-xs text-muted-foreground">
                      We&apos;ll ask you to set a password after both OTP checks are done.
                    </div>
                  </div>
                </div>
                <Button
                  onClick={nextStep}
                  disabled={!canProceed()}
                  className="w-full mt-6 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary gap-2"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </Button>
              </motion.div>
            )}

            {/* Step 1: Phone + OTP */}
            {step === 1 && (
              <motion.div
                key="phone"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col"
              >
                <div className="flex-1 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <Phone className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-center mb-2">
                    <h2 className="text-lg font-semibold text-foreground">
                      Verify Phone Number
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      We&apos;ll send a 6-digit OTP to your registered mobile
                    </p>
                  </div>

                  {!phoneVerified ? (
                    <>
                      <div className="space-y-2">
                        <Label className="text-foreground">Phone Number</Label>
                        <div className="relative">
                          <Phone className="absolute left-3 top-1/3 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            type="tel"
                            placeholder="10-digit mobile number"
                            value={phone}
                            onChange={(e) => handlePhoneChange(e.target.value)}
                            disabled={phoneSent}
                            className="pl-10 bg-secondary/50 border-border/50 text-foreground placeholder:text-muted-foreground"
                          />
                          <p className="text-[11px] text-muted-foreground mt-1">
                            Digits only • exactly 10 numbers.
                          </p>
                        </div>
                        {!phoneSent && (
                          <Button
                            onClick={requestPhoneOtp}
                            disabled={!canSendPhoneOtp || sendingPhoneOtp}
                            className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80 gap-2"
                          >
                            {sendingPhoneOtp ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              "Send OTP"
                            )}
                          </Button>
                        )}
                      </div>
                      {phoneSent && (
                        <div className="space-y-3">
                          <Label className="text-foreground text-center block">
                            Enter OTP
                          </Label>
                          {renderOtpInputs(phoneOtp, setPhoneOtp, phoneOtpRefs)}
                          <div className="text-center text-[11px] text-muted-foreground">
                            Didn&apos;t get it?{" "}
                            <button
                              type="button"
                              onClick={requestPhoneOtp}
                              disabled={sendingPhoneOtp}
                              className="text-primary hover:underline disabled:opacity-50"
                            >
                              {sendingPhoneOtp ? "Resending..." : "Resend OTP"}
                            </button>
                          </div>
                          <Button
                            onClick={verifyPhoneOtp}
                            disabled={phoneOtpValue.length < 6 || verifyingPhone}
                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                          >
                            {verifyingPhone ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              "Verify OTP"
                            )}
                          </Button>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-4">
                      <CheckCircle2 className="w-10 h-10 text-accent" />
                      <p className="text-sm font-medium text-foreground">
                        Phone verified successfully
                      </p>
                      <p className="text-xs text-muted-foreground">{phone}</p>
                    </div>
                  )}
                </div>
                <div className="flex gap-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={prevStep}
                    className="gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    onClick={nextStep}
                    disabled={!canProceed()}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary gap-2"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Email + OTP */}
            {step === 2 && (
              <motion.div
                key="email"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col"
              >
                <div className="flex-1 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <Mail className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-center mb-2">
                    <h2 className="text-lg font-semibold text-foreground">
                      Verify Email Address
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      We&apos;ll send a 6-digit OTP to your email
                    </p>
                  </div>

                  {!emailVerified ? (
                    <>
                      <div className="space-y-2">
                        <Label className="text-foreground">Email Address</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input
                            type="email"
                            value={email}
                            disabled
                            className="pl-10 bg-secondary/30 border-border/50 text-foreground"
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                          <span>OTP sent automatically after phone verification.</span>
                          <button
                            type="button"
                            onClick={requestEmailOtp}
                            disabled={sendingEmailOtp}
                            className="text-primary hover:underline disabled:opacity-50"
                          >
                            {sendingEmailOtp ? "Sending..." : "Resend"}
                          </button>
                        </div>
                      </div>
                      {emailSent ? (
                        <div className="space-y-3">
                          <Label className="text-foreground text-center block">
                            Enter OTP
                          </Label>
                          {renderOtpInputs(emailOtp, setEmailOtp, emailOtpRefs)}
                          <Button
                            onClick={verifyEmailOtp}
                            disabled={emailOtpValue.length < 6 || verifyingEmail}
                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
                          >
                            {verifyingEmail ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              "Verify OTP"
                            )}
                          </Button>
                        </div>
                      ) : (
                        <div className="rounded-lg border border-border/50 bg-secondary/30 px-3 py-2 text-xs text-muted-foreground">
                          Complete phone verification to receive the email OTP.
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-4">
                      <CheckCircle2 className="w-10 h-10 text-accent" />
                      <p className="text-sm font-medium text-foreground">
                        Email verified successfully
                      </p>
                      <p className="text-xs text-muted-foreground">{email}</p>
                    </div>
                  )}
                </div>
                <div className="flex gap-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={prevStep}
                    className="gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    onClick={nextStep}
                    disabled={!canProceed()}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary gap-2"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Create Password */}
            {step === 3 && (
              <motion.div
                key="password"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col"
              >
                <div className="flex-1 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <Shield className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-center mb-2 space-y-1">
                    <h2 className="text-lg font-semibold text-foreground">
                      Set a secure password
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      This password secures your verified account
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label className="text-foreground">Create Password</Label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Minimum 8 characters"
                          value={accountPassword}
                          onChange={(e) => handlePasswordChange(e.target.value)}
                          className="bg-secondary/50 border-border/50 text-foreground pr-12"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-foreground">Confirm Password</Label>
                      <div className="relative">
                        <Input
                          type={showConfirmPassword ? "text" : "password"}
                          placeholder="Re-enter password"
                          value={confirmPassword}
                          onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                          className="bg-secondary/50 border-border/50 text-foreground pr-12"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      Must include uppercase, lowercase, number and special character
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={prevStep}
                    className="gap-1"
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                  <Button
                    onClick={handleCompleteRegistration}
                    disabled={!canProceed() || completingRegistration}
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary gap-2"
                  >
                    {completingRegistration ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>Create Account <ArrowRight className="w-4 h-4" /></>
                    )}
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Success */}
            {step === 4 && (
              <motion.div
                key="done"
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
                className="flex-1 flex flex-col items-center justify-center text-center py-6"
              >
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-9 h-9 text-accent" />
                </div>
                <h2 className="text-xl font-bold text-foreground">
                  You&apos;re all set!
                </h2>
                <p className="text-sm text-muted-foreground mt-2 max-w-xs">
                  Your CiviLens account is ready. Sign in to track and submit
                  civic complaints in real time.
                </p>
                <div className="mt-4 p-3 rounded-lg bg-secondary/30 border border-border/50 text-xs text-muted-foreground w-full">
                  <p>
                    <span className="font-medium text-foreground">Name:</span>{" "}
                    {fullName}
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Phone:</span>{" "}
                    {phone}
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Email:</span>{" "}
                    {email}
                  </p>
                </div>
                <div className="flex gap-3 mt-6 w-full">
                  <Button variant="outline" asChild className="flex-1">
                    <Link to="/">Go Home</Link>
                  </Button>
                  <Button
                    asChild
                    className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <Link to="/login">Sign In</Link>
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {step < STEPS.length - 1 && (
          <p className="text-center text-sm text-muted-foreground mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline">
              Sign in
            </Link>
          </p>
        )}
      </motion.div>
    </div>
  );
};
export default Register;
