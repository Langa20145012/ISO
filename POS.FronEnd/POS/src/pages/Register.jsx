import React, { useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "@/api/posApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, Loader2, ShoppingBag, Store, Shield, User, ArrowRight, ArrowLeft, Check, Phone } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import { GoogleLogin } from '@react-oauth/google';
import { toast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const ROLES = [
  {
    key: "SuperAdmin",
    label: "Super Admin",
    subtitle: "System administration (up to 5 Super Users can be registered)",
    icon: Shield,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    activeBg: "bg-red-600",
    activeBorder: "border-red-600",
    badge: "bg-red-100 text-red-700",
  },
  {
    key: "Customer",
    label: "Buyer / Customer",
    subtitle: "Shop from our e-commerce store",
    icon: ShoppingBag,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    activeBg: "bg-blue-600",
    activeBorder: "border-blue-600",
    badge: "bg-blue-100 text-blue-700",
  }
];

const STEPS = ["role", "details", "success"];

const slideVariants = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -40 : 40 }),
};

export default function Register() {
  const [step, setStep] = useState("role");
  const [direction, setDirection] = useState(1);
  const [selectedRole, setSelectedRole] = useState(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAutoLoggedIn, setIsAutoLoggedIn] = useState(false);

  const goTo = (newStep) => {
    const idx = (s) => STEPS.indexOf(s);
    setDirection(idx(newStep) > idx(step) ? 1 : -1);
    setStep(newStep);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await apiClient.auth.register({ email, password, role: selectedRole, full_name: fullName, phone });
      
      // Auto-login since OTP is bypassed
      try {
        await apiClient.auth.loginViaEmailPassword(email, password);
        setIsAutoLoggedIn(true);
      } catch (loginErr) {
        setIsAutoLoggedIn(false);
      }
      goTo("success");
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setError("");
      setLoading(true);
      await apiClient.auth.loginWithGoogle(credentialResponse.credential);
      window.location.href = import.meta.env.PROD ? "/ISO/" : "/";
    } catch (err) {
      setError(err.message || "Google Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Google Login was unsuccessful. Please try again.");
  };

  const roleObj = ROLES.find((r) => r.key === selectedRole);

  const stepProgress = { role: 33, details: 66, success: 100 }[step];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      <Link to="/" className="absolute top-4 left-4 sm:top-8 sm:left-8 z-50">
        <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Button>
      </Link>
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

      <div className="w-full max-w-lg z-10 border border-white/10 bg-black/20 backdrop-blur-md rounded-[3rem] p-6 sm:p-10 shadow-2xl">
        {/* Logo */}
        <div className="text-center mb-8 w-full">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent mb-4 shadow-lg shadow-primary/30">
            <Store className="w-8 h-8 text-white" aria-hidden="true" />
          </div>
          <h1 className="font-heading font-black text-2xl sm:text-3xl tracking-tight text-foreground">
            Create an Account
          </h1>
          <p className="text-muted-foreground mt-2 font-light">Join ISO Standards III today</p>
        </div>

        {/* Card */}
        <div className="bg-card/90 backdrop-blur-xl border border-primary/20 rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.12)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-accent to-primary" />
          {/* Progress bar */}
          <div className="h-1 bg-muted">
            <motion.div
              className="h-full bg-primary rounded-full"
              animate={{ width: `${stepProgress}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>

          {/* Step indicator */}
          <div className="flex items-center justify-between px-6 pt-5 pb-2">
            {STEPS.map((s, i) => {
              const done = STEPS.indexOf(step) > i;
              const active = step === s;
              return (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                      done
                        ? "bg-primary text-primary-foreground"
                        : active
                        ? "bg-primary text-primary-foreground ring-4 ring-primary/20"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {done ? <Check className="w-3 h-3" /> : i + 1}
                  </div>
                  <span
                    className={`text-xs font-medium hidden sm:block ${
                      active ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {["Choose Role", "Your Details", "Success"][i]}
                  </span>
                  {i < STEPS.length - 1 && <div className="flex-1 h-px bg-border mx-2" />}
                </div>
              );
            })}
          </div>

          <div className="p-6 pt-4 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              {/* ----- STEP 1: Role Selection ----- */}
              {step === "role" && (
                <motion.div
                  key="role"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                >
                  <h2 className="font-bold text-xl mb-1">Who are you registering as?</h2>
                  <p className="text-muted-foreground text-sm mb-5">
                    Choose your role to get the right experience.
                  </p>

                  <div className="space-y-3 mb-6">
                    {ROLES.map((role) => {
                      const Icon = role.icon;
                      const isSelected = selectedRole === role.key;
                      return (
                        <button
                          key={role.key}
                          type="button"
                          onClick={() => setSelectedRole(role.key)}
                          className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all duration-200 text-left group ${
                            isSelected
                              ? `${role.activeBorder} bg-primary/5`
                              : `border-border hover:border-muted-foreground/40 hover:bg-muted/30`
                          }`}
                        >
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                              isSelected ? role.activeBg : role.bg
                            }`}
                          >
                            <Icon
                              className={`w-6 h-6 ${isSelected ? "text-white" : role.color}`}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm text-foreground">{role.label}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{role.subtitle}</p>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                              isSelected ? `${role.activeBorder} ${role.activeBg}` : "border-border"
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <Button
                    className="w-full h-12 font-semibold gap-2"
                    disabled={!selectedRole}
                    onClick={() => goTo("details")}
                  >
                    Continue as {selectedRole ? ROLES.find((r) => r.key === selectedRole)?.label : "..."}
                    <ArrowRight className="w-4 h-4" />
                  </Button>

                  {/* Divider + Google */}
                  <div className="relative my-4">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-background px-3 text-muted-foreground">or</span>
                    </div>
                  </div>
                  <div className="flex justify-center mb-6">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={handleGoogleError}
                      shape="pill"
                      size="large"
                    />
                  </div>

                  <p className="text-center text-sm text-muted-foreground mt-5">
                    Already have an account?{" "}
                    <Link to="/login" className="text-primary font-medium hover:underline">
                      Log in
                    </Link>
                  </p>
                </motion.div>
              )}

              {/* ----- STEP 2: Details Form ----- */}
              {step === "details" && (
                <motion.div
                  key="details"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                >
                  {/* Role badge */}
                  {roleObj && (
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-4 ${roleObj.badge}`}>
                      <roleObj.icon className="w-3.5 h-3.5" />
                      Registering as {roleObj.label}
                    </div>
                  )}

                  <h2 className="font-bold text-xl mb-1">Your details</h2>
                  <p className="text-muted-foreground text-sm mb-5">Fill in your account information.</p>

                  {error && (
                    <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-sm border border-destructive/20">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="fullName"
                          type="text"
                          autoComplete="name"
                          autoFocus
                          placeholder="Jane Doe"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="pl-10 h-12"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 h-12"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          autoComplete="tel"
                          placeholder="+27..."
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="pl-10 h-12"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          autoComplete="new-password"
                          placeholder="********"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10 h-12"
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirm">Confirm Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="confirm"
                          type="password"
                          autoComplete="new-password"
                          placeholder="********"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="pl-10 h-12"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        className="h-12 gap-1.5"
                        onClick={() => goTo("role")}
                      >
                        <ArrowLeft className="w-4 h-4" /> Back
                      </Button>
                      <Button type="submit" className="flex-1 h-12 font-semibold" disabled={loading}>
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Creating account...
                          </>
                        ) : (
                          <>Create account <ArrowRight className="w-4 h-4 ml-1" /></>
                        )}
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* ----- STEP 3: Success Screen ----- */}
              {step === "success" && (
                <motion.div
                  key="success"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3 }}
                >
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                    <Check className="w-7 h-7 text-emerald-500" />
                  </div>
                  <h2 className="font-bold text-xl text-center mb-1">Registration Successful!</h2>
                  
                  {isAutoLoggedIn ? (
                    <p className="text-muted-foreground text-sm text-center mb-6">
                      Your account has been created and you are now logged in.
                    </p>
                  ) : (
                    <p className="text-muted-foreground text-sm text-center mb-6">
                      Your account has been created successfully and is currently <strong>pending admin approval</strong>. Once approved, you will be able to log in.
                    </p>
                  )}

                  <Button
                    className="w-full h-12 font-semibold"
                    onClick={() => {
                      if (isAutoLoggedIn) {
                        const base = import.meta.env.PROD ? "/ISO" : "";
                        if (selectedRole === "standardUser") {
                          window.location.href = `${base}/standardUser/dashboard`;
                        } else if (selectedRole === "Admin") {
                          window.location.href = `${base}/standardUser/approvals`;
                        } else {
                          window.location.href = `${base}/home`;
                        }
                      } else {
                        const base = import.meta.env.PROD ? "/ISO" : "";
                        window.location.href = `${base}/login`;
                      }
                    }}
                  >
                    {isAutoLoggedIn ? "Proceed to Dashboard / Home" : "Go to Login"}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
