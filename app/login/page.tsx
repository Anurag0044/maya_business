"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Check,
  User,
  Phone,
  Building2,
  AlertCircle,
} from "lucide-react";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type AuthProvider,
} from "firebase/auth";
import MayaBrand from "@/components/MayaBrand";
import { createSession } from "@/app/actions/auth";
import { ApiError, exchangeFirebaseToken, isApiConfigured } from "@/lib/api";
import {
  createAppleProvider,
  createGoogleProvider,
  createMicrosoftProvider,
  getFirebaseAuth,
  isFirebaseConfigured,
} from "@/lib/firebase";

type AuthMode = "signin" | "signup" | "onboarding";

const BUSINESS_TYPES = [
  { value: "GENERAL", label: "General Business" },
  { value: "HEALTHCARE", label: "Clinic & Healthcare" },
  { value: "WELLNESS", label: "Salon & Wellness" },
  { value: "REAL_ESTATE", label: "Real Estate" },
  { value: "CONSULTING", label: "Consulting & Legal" },
  { value: "EDUCATION", label: "Education" },
  { value: "HOSPITALITY", label: "Hospitality" },
];

function GoogleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

function MicrosoftIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="1" width="9" height="9" fill="#00A4EF" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#00A4EF" />
    </svg>
  );
}

function AppleIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 384 512" fill="currentColor" aria-hidden="true">
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

function formatAuthError(err: unknown): string | null {
  if (err instanceof ApiError) {
    if (/firebase/i.test(err.message)) {
      return err.status === 401
        ? "Your session expired. Please sign in again."
        : "Unable to complete sign-in right now. Please try again.";
    }
    return err.message;
  }

  if (typeof err === "object" && err !== null && "code" in err) {
    const code = String((err as { code: unknown }).code);
    switch (code) {
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return null;
      case "auth/invalid-credential":
      case "auth/user-not-found":
      case "auth/wrong-password":
        return "Invalid email or password.";
      case "auth/invalid-email":
        return "Please enter a valid email address.";
      case "auth/email-already-in-use":
        return "An account with this email already exists. Try signing in instead.";
      case "auth/weak-password":
        return "Password should be at least 8 characters.";
      case "auth/too-many-requests":
        return "Too many attempts. Please wait a moment and try again.";
      case "auth/popup-blocked":
        return "Pop-up window was blocked by your browser. Allow pop-ups and try again.";
      case "auth/network-request-failed":
        return "Unable to reach the sign-in service. Check your connection and try again.";
      case "auth/unauthorized-domain":
        return "Sign-in is unavailable from this domain right now.";
      case "auth/user-disabled":
        return "This account has been disabled.";
      case "auth/account-exists-with-different-credential":
        return "This email is linked with a different sign-in provider.";
      case "auth/operation-not-allowed":
        return "This sign-in option is unavailable right now. Please sign in with email and password.";
      case "auth/internal-error":
        return "Unable to complete sign-in right now. Please try again.";
      default:
        break;
    }
  }

  if (err instanceof Error && err.message) {
    if (/firebase/i.test(err.message)) {
      return "Unable to complete sign-in right now. Please try again.";
    }
    return err.message;
  }
  return "Authentication failed. Please try again.";
}

const FIELD_BASE_CLASS =
  "w-full h-10 [@media(pointer:coarse)]:min-h-[44px] rounded-[13px] bg-[#0b0e16]/80 border border-white/[0.08] text-[16px] sm:text-[13px] text-white placeholder:text-[#7C8494] focus:outline-none focus:border-white/25 focus:bg-[#0e121d] focus:ring-1 focus:ring-white/10 transition-all duration-200";

const ICON_FIELD_CLASS = `${FIELD_BASE_CLASS} pl-9.5 pr-3.5`;
const PASSWORD_FIELD_CLASS = `${FIELD_BASE_CLASS} pl-9.5 pr-10`;
const FIELD_ICON_CLASS =
  "absolute left-3 top-1/2 -translate-y-1/2 w-[14px] h-[14px] text-[#7C8494] group-focus-within:text-white transition-colors pointer-events-none";
const CARD_EYEBROW_CLASS =
  "text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.26em] inline-block animate-luxury-shimmer select-none";

function getSafeRedirectPath(): string {
  if (typeof window === "undefined") return "/workspace";
  const next = new URLSearchParams(window.location.search).get("next") || "";
  if (next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/workspace";
}

export default function LoginPage() {
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("GENERAL");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [pendingIdToken, setPendingIdToken] = useState<string | null>(null);

  const switchMode = (nextMode: AuthMode) => {
    setErrorMessage(null);
    setInfoMessage(null);
    setAuthMode(nextMode);
  };

  const completeSessionAndRedirect = async (accessToken: string) => {
    const maxAge = keepSignedIn ? 60 * 60 * 24 * 7 : undefined;
    await createSession(accessToken, maxAge);
    window.location.href = getSafeRedirectPath();
  };

  const assertClientsReady = () => {
    if (!isFirebaseConfigured || !isApiConfigured) {
      throw new Error(
        "Sign-in service is temporarily unavailable. Please try again shortly."
      );
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim() || !password) {
      setErrorMessage("Enter your email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      assertClientsReady();
      const auth = getFirebaseAuth();
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await cred.user.getIdToken();
      const res = await exchangeFirebaseToken({ id_token: idToken });

      if (res.needs_onboarding || !res.access_token) {
        setPendingIdToken(idToken);
        if (!name && cred.user.displayName) setName(cred.user.displayName);
        if (!phone && cred.user.phoneNumber) setPhone(cred.user.phoneNumber);
        setAuthMode("onboarding");
        setIsSubmitting(false);
        return;
      }

      await completeSessionAndRedirect(res.access_token);
    } catch (err) {
      const msg = formatAuthError(err);
      if (msg) setErrorMessage(msg);
      setIsSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage("Full name must be at least 2 characters.");
      return;
    }
    if (businessName.trim().length < 2) {
      setErrorMessage("Business name must be at least 2 characters.");
      return;
    }
    if (!email.trim()) {
      setErrorMessage("Enter a valid work email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      assertClientsReady();
      const auth = getFirebaseAuth();

      let idToken = pendingIdToken;
      if (!idToken) {
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        await updateProfile(cred.user, { displayName: name.trim() });
        idToken = await cred.user.getIdToken(true);
        setPendingIdToken(idToken);
      }

      const res = await exchangeFirebaseToken({
        id_token: idToken,
        business_name: businessName.trim(),
        business_type: businessType,
        name: name.trim(),
        phone: phone.trim() || undefined,
      });

      if (!res.access_token) {
        throw new Error("Unable to issue workspace session.");
      }

      await completeSessionAndRedirect(res.access_token);
    } catch (err) {
      const msg = formatAuthError(err);
      if (msg) setErrorMessage(msg);
      setIsSubmitting(false);
    }
  };

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (businessName.trim().length < 2) {
      setErrorMessage("Enter your business name (at least 2 characters).");
      return;
    }

    setIsSubmitting(true);
    try {
      assertClientsReady();
      const auth = getFirebaseAuth();
      const freshToken =
        (auth.currentUser && (await auth.currentUser.getIdToken())) ||
        pendingIdToken;

      if (!freshToken) {
        setAuthMode("signin");
        throw new Error("Your sign-in session expired. Please sign in again.");
      }

      const res = await exchangeFirebaseToken({
        id_token: freshToken,
        business_name: businessName.trim(),
        business_type: businessType,
        name: name.trim() || undefined,
        phone: phone.trim() || undefined,
      });

      if (!res.access_token) {
        throw new Error("Unable to create workspace session.");
      }

      await completeSessionAndRedirect(res.access_token);
    } catch (err) {
      const msg = formatAuthError(err);
      if (msg) setErrorMessage(msg);
      setIsSubmitting(false);
    }
  };

  const handleSocialSignIn = async (providerFactory: () => AuthProvider) => {
    setErrorMessage(null);
    setInfoMessage(null);
    setIsSubmitting(true);

    try {
      assertClientsReady();
      const auth = getFirebaseAuth();
      const cred = await signInWithPopup(auth, providerFactory());
      const idToken = await cred.user.getIdToken();
      const res = await exchangeFirebaseToken({ id_token: idToken });

      if (res.needs_onboarding || !res.access_token) {
        setPendingIdToken(idToken);
        if (!name && cred.user.displayName) setName(cred.user.displayName);
        if (!phone && cred.user.phoneNumber) setPhone(cred.user.phoneNumber);
        setAuthMode("onboarding");
        setIsSubmitting(false);
        return;
      }

      await completeSessionAndRedirect(res.access_token);
    } catch (err) {
      const msg = formatAuthError(err);
      if (msg) setErrorMessage(msg);
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setErrorMessage(null);
    setInfoMessage(null);

    if (!email.trim()) {
      setErrorMessage("Enter your email address first to reset your password.");
      return;
    }

    try {
      if (!isFirebaseConfigured) {
        throw new Error(
          "Password reset is temporarily unavailable. Please try again shortly."
        );
      }
      const auth = getFirebaseAuth();
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMessage("Password reset email sent. Check your inbox.");
    } catch (err) {
      const msg = formatAuthError(err);
      if (msg) setErrorMessage(msg);
    }
  };

  const handleCancelOnboarding = async () => {
    setPendingIdToken(null);
    setErrorMessage(null);
    try {
      if (isFirebaseConfigured) {
        await signOut(getFirebaseAuth());
      }
    } catch {
      // Ignore sign-out errors when resetting local onboarding state
    }
    setAuthMode("signin");
  };

  return (
    <main className="relative min-h-dvh w-full flex flex-col justify-between font-sans bg-[#060709] text-white">
      {/* ========================================================================= */}
      {/* 1. PRISTINE ARCHITECTURAL EXECUTIVE BACKGROUND                            */}
      {/* ========================================================================= */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <Image
          src="/login-facade.jpg"
          alt="MAYA Architectural Glass Facade"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060709]/55 via-transparent to-[#060709]/35 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060709]/55 via-[#060709]/15 to-[#060709]/75 lg:from-black/25 lg:via-transparent lg:to-[#060709]/75 pointer-events-none" />

        <div
          className="absolute -top-32 -right-24 w-[520px] h-[520px] rounded-full pointer-events-none opacity-15 blur-[100px]"
          style={{
            background: "radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* ========================================================================= */}
      {/* 2. TOP HEADER NAVIGATION                                                 */}
      {/* ========================================================================= */}
      <header className="relative z-20 w-full px-5 sm:px-10 lg:px-14 py-2.5 sm:py-3.5 flex items-center justify-between shrink-0 select-none">
        <MayaBrand href="/" animated={false} surface="dark" />
      </header>

      {/* ========================================================================= */}
      {/* 3. MAIN HERO CONTENT & FLOATING GLASS CARD                               */}
      {/* ========================================================================= */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-10 lg:px-14 flex-1 flex flex-col lg:flex-row items-center justify-center lg:justify-between gap-3 sm:gap-5 lg:gap-12 py-1 sm:py-2 min-h-0">
        {/* Left Column: Authentic Editorial Headline */}
        <div className="w-full lg:w-auto lg:flex-1 flex flex-col justify-center items-center lg:items-start text-center lg:text-left max-w-lg lg:-translate-y-4">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="mb-1.5 sm:mb-2.5">
              <span className="text-[10.5px] sm:text-[12px] lg:text-[13px] font-medium uppercase tracking-[0.22em] inline-block animate-shiny-text select-none">
                Operate Business with MΛYΛ
              </span>
            </div>

            <h1 className="hidden lg:block text-[clamp(2.2rem,3.4vw,3.55rem)] font-light tracking-[-0.03em] leading-[1.04] text-white space-y-0.5 text-balance">
              <div>Operate</div>
              <div>Smarter.</div>
              <div className="text-[#8e98ab]">Go Further.</div>
            </h1>

            <h1 className="lg:hidden text-[clamp(1.45rem,4.4vw,2rem)] font-light tracking-[-0.025em] leading-[1.12] text-white text-balance">
              <span>Operate Smarter. </span>
              <span className="text-[#b4bfd2]">Go Further.</span>
            </h1>
          </motion.div>
        </div>

        {/* Right Column: Sleek, Compact Luxury Glass Card */}
        <div className="w-full max-w-[385px] sm:max-w-[395px] relative shrink-0">
          <div
            className="absolute -inset-2 rounded-[30px] pointer-events-none opacity-20 blur-[28px]"
            style={{
              background:
                "radial-gradient(circle at 65% 65%, rgba(255, 255, 255, 0.08) 0%, transparent 70%)",
            }}
          />

          <div className="relative rounded-[24px] p-5 sm:p-6 bg-[#090C12]/95 backdrop-blur-2xl border border-white/[0.08] shadow-[0_25px_65px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col">
            {errorMessage && (
              <div
                role="alert"
                className="mb-3 px-3 py-2 rounded-[12px] bg-rose-500/10 border border-rose-400/25 text-[11.5px] text-rose-200 flex items-start gap-2 select-text"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-300" aria-hidden="true" />
                <span className="leading-snug">{errorMessage}</span>
              </div>
            )}

            {infoMessage && (
              <div
                role="status"
                className="mb-3 px-3 py-2 rounded-[12px] bg-emerald-500/10 border border-emerald-400/25 text-[11.5px] text-emerald-200 flex items-start gap-2 select-text"
              >
                <Check className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-300" aria-hidden="true" />
                <span className="leading-snug">{infoMessage}</span>
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              {authMode === "signin" && (
                <motion.div
                  key="signin"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <div className="mb-3.5 sm:mb-4">
                    <div className="mb-1.5">
                      <span className={CARD_EYEBROW_CLASS}>
                        WELCOME
                      </span>
                    </div>

                    <h2
                      id="signin-heading"
                      className="text-[21px] sm:text-[23px] font-light tracking-[-0.025em] leading-[1.2] text-balance"
                    >
                      <span className="block text-white">Sign in to</span>
                      <span className="block text-[#8e98ab]">MΛYΛ Business.</span>
                    </h2>
                  </div>

                  <form
                    onSubmit={handleSignInSubmit}
                    aria-labelledby="signin-heading"
                    noValidate
                    className="flex flex-col gap-2"
                  >
                    <div className="relative group">
                      <label htmlFor="signin-email" className="sr-only">
                        Email address
                      </label>
                      <Mail aria-hidden="true" className={FIELD_ICON_CLASS} />
                      <input
                        id="signin-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email address"
                        autoComplete="username"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        required
                        className={ICON_FIELD_CLASS}
                      />
                    </div>

                    <div className="relative group">
                      <label htmlFor="signin-password" className="sr-only">
                        Password
                      </label>
                      <Lock aria-hidden="true" className={FIELD_ICON_CLASS} />
                      <input
                        id="signin-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        autoComplete="current-password"
                        enterKeyHint="done"
                        required
                        className={PASSWORD_FIELD_CLASS}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-pressed={showPassword}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8e95a5] hover:text-white transition-colors p-1.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-[11.5px] px-0.5 py-0.5">
                      <label className="group inline-flex items-center gap-2 text-[#8e95a5] hover:text-white transition-colors cursor-pointer select-none min-h-[24px]">
                        <input
                          type="checkbox"
                          checked={keepSignedIn}
                          onChange={(e) => setKeepSignedIn(e.target.checked)}
                          className="peer sr-only"
                        />
                        <div
                          className={`w-3.5 h-3.5 rounded-[4px] border transition-all duration-200 flex items-center justify-center peer-focus-visible:ring-2 peer-focus-visible:ring-white/70 ${keepSignedIn
                              ? "bg-[#141a24] border-white/30 text-white shadow-[0_0_8px_rgba(255,255,255,0.06)]"
                              : "bg-[#0b0e16]/80 border-white/15 group-hover:border-white/30"
                            }`}
                        >
                          {keepSignedIn && (
                            <Check className="w-2.5 h-2.5 stroke-[2.6] text-neutral-200" aria-hidden="true" />
                          )}
                        </div>
                        <span>Keep me signed in</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[#8e95a5] hover:text-white transition-colors cursor-pointer min-h-[24px] outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded px-1 -mr-1"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group relative w-full h-10 [@media(pointer:coarse)]:min-h-[44px] rounded-full mt-0.5 bg-white text-black font-medium text-[13px] tracking-tight flex items-center justify-center gap-2 hover:bg-neutral-100 active:scale-[0.99] transition-all duration-200 shadow-[0_2px_14px_rgba(255,255,255,0.08)] outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer disabled:opacity-60 select-none"
                    >
                      <span>{isSubmitting ? "Signing in..." : "Sign in"}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                    </button>

                    <div className="relative flex items-center justify-center my-1.5">
                      <div className="w-full border-t border-white/[0.07]" />
                      <span className="absolute px-2.5 bg-[#090C12] text-[10.5px] lowercase text-[#6b7280] font-sans select-none">
                        or continue with
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleSocialSignIn(createGoogleProvider)}
                        className="h-9.5 [@media(pointer:coarse)]:min-h-[44px] rounded-[12px] bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.07] hover:border-white/20 active:scale-[0.98] transition-all flex items-center justify-center group cursor-pointer disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                        aria-label="Continue with Google"
                      >
                        <GoogleIcon className="w-4 h-4 transition-transform duration-200 group-hover:scale-105" />
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleSocialSignIn(createMicrosoftProvider)}
                        className="h-9.5 [@media(pointer:coarse)]:min-h-[44px] rounded-[12px] bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.07] hover:border-white/20 active:scale-[0.98] transition-all flex items-center justify-center group cursor-pointer disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                        aria-label="Continue with Microsoft"
                      >
                        <MicrosoftIcon className="w-4 h-4 transition-transform duration-200 group-hover:scale-105" />
                      </button>

                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handleSocialSignIn(createAppleProvider)}
                        className="h-9.5 [@media(pointer:coarse)]:min-h-[44px] rounded-[12px] bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.07] hover:border-white/20 active:scale-[0.98] transition-all flex items-center justify-center group text-white/90 hover:text-white cursor-pointer disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                        aria-label="Continue with Apple"
                      >
                        <AppleIcon className="w-4 h-4 transition-transform duration-200 group-hover:scale-105" />
                      </button>
                    </div>

                    <div className="mt-2 pt-2.5 border-t border-white/[0.07]">
                      <button
                        type="button"
                        onClick={() => switchMode("signup")}
                        className="group relative w-full h-9.5 [@media(pointer:coarse)]:min-h-[44px] px-4 rounded-[12px] bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/20 active:scale-[0.99] transition-all duration-200 flex items-center justify-between cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                      >
                        <span className="text-[12.5px] font-medium text-white">
                          Create account
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#6b7280] group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {authMode === "signup" && (
                <motion.div
                  key="signup"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <div className="mb-3.5 sm:mb-4">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className={CARD_EYEBROW_CLASS}>
                        GET STARTED
                      </span>
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className="inline-flex items-center gap-1.5 text-[11px] text-[#8e95a5] hover:text-white transition-colors cursor-pointer select-none min-h-[24px] outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded px-1 -mr-1"
                      >
                        <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                        <span>Sign in</span>
                      </button>
                    </div>

                    <h2
                      id="signup-heading"
                      className="text-[21px] sm:text-[23px] font-light tracking-[-0.025em] leading-[1.2] text-balance"
                    >
                      <span className="block text-white">Create your</span>
                      <span className="block text-[#8e98ab]">MΛYΛ Account.</span>
                    </h2>
                  </div>

                  <form
                    onSubmit={handleSignUpSubmit}
                    aria-labelledby="signup-heading"
                    noValidate
                    className="flex flex-col gap-2"
                  >
                    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
                      <div className="relative group">
                        <label htmlFor="signup-name" className="sr-only">
                          Full name
                        </label>
                        <User aria-hidden="true" className={FIELD_ICON_CLASS} />
                        <input
                          id="signup-name"
                          name="name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Full name"
                          required
                          autoComplete="name"
                          enterKeyHint="next"
                          className={ICON_FIELD_CLASS}
                        />
                      </div>

                      <div className="relative group">
                        <label htmlFor="signup-phone" className="sr-only">
                          Phone number (optional)
                        </label>
                        <Phone aria-hidden="true" className={FIELD_ICON_CLASS} />
                        <input
                          id="signup-phone"
                          name="phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Phone"
                          autoComplete="tel"
                          enterKeyHint="next"
                          className={ICON_FIELD_CLASS}
                        />
                      </div>
                    </div>

                    <div className="relative group">
                      <label htmlFor="signup-business" className="sr-only">
                        Business name
                      </label>
                      <Building2 aria-hidden="true" className={FIELD_ICON_CLASS} />
                      <input
                        id="signup-business"
                        name="organization"
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Business name"
                        required
                        autoComplete="organization"
                        enterKeyHint="next"
                        className={ICON_FIELD_CLASS}
                      />
                    </div>

                    <div className="relative group">
                      <label htmlFor="signup-email" className="sr-only">
                        Work email address
                      </label>
                      <Mail aria-hidden="true" className={FIELD_ICON_CLASS} />
                      <input
                        id="signup-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Work email address"
                        required
                        autoComplete="username"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        enterKeyHint="next"
                        className={ICON_FIELD_CLASS}
                      />
                    </div>

                    <div className="relative group">
                      <label htmlFor="signup-password" className="sr-only">
                        Create password
                      </label>
                      <Lock aria-hidden="true" className={FIELD_ICON_CLASS} />
                      <input
                        id="signup-password"
                        name="new-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create password (8+ chars)"
                        minLength={8}
                        required
                        autoComplete="new-password"
                        enterKeyHint="done"
                        className={PASSWORD_FIELD_CLASS}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-pressed={showPassword}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8e95a5] hover:text-white transition-colors p-1.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <p className="text-[10px] text-[#6b7280] px-0.5 leading-snug">
                      By registering, you agree to our{" "}
                      <a
                        href="#terms"
                        className="text-[#8e95a5] hover:text-white transition-colors underline underline-offset-2"
                      >
                        Terms
                      </a>{" "}
                      and{" "}
                      <a
                        href="#privacy"
                        className="text-[#8e95a5] hover:text-white transition-colors underline underline-offset-2"
                      >
                        Privacy Policy
                      </a>.
                    </p>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group relative w-full h-10 [@media(pointer:coarse)]:min-h-[44px] rounded-full mt-0.5 bg-white text-black font-medium text-[13px] tracking-tight flex items-center justify-center gap-2 hover:bg-neutral-100 active:scale-[0.99] transition-all duration-200 shadow-[0_2px_14px_rgba(255,255,255,0.08)] outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer disabled:opacity-60 select-none"
                    >
                      <span>{isSubmitting ? "Creating account..." : "Create Account"}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                    </button>

                    <div className="pt-1 text-center text-[11px] text-[#8e95a5]">
                      <span>Already have an account? </span>
                      <button
                        type="button"
                        onClick={() => switchMode("signin")}
                        className="text-white hover:underline underline-offset-2 transition-colors font-medium cursor-pointer"
                      >
                        Sign in
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}

              {authMode === "onboarding" && (
                <motion.div
                  key="onboarding"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                >
                  <div className="mb-3.5 sm:mb-4">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className={CARD_EYEBROW_CLASS}>
                        FINAL STEP
                      </span>
                      <button
                        type="button"
                        onClick={handleCancelOnboarding}
                        className="inline-flex items-center gap-1.5 text-[11px] text-[#8e95a5] hover:text-white transition-colors cursor-pointer select-none min-h-[24px] outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded px-1 -mr-1"
                      >
                        <ArrowLeft className="w-3 h-3" aria-hidden="true" />
                        <span>Back</span>
                      </button>
                    </div>

                    <h2
                      id="onboarding-heading"
                      className="text-[21px] sm:text-[23px] font-light tracking-[-0.025em] leading-[1.2] text-balance"
                    >
                      <span className="block text-white">Name your</span>
                      <span className="block text-[#8e98ab]">MΛYΛ Workspace.</span>
                    </h2>
                  </div>

                  <form
                    onSubmit={handleOnboardingSubmit}
                    aria-labelledby="onboarding-heading"
                    noValidate
                    className="flex flex-col gap-2"
                  >
                    <div className="relative group">
                      <label htmlFor="onboarding-business" className="sr-only">
                        Business name
                      </label>
                      <Building2 aria-hidden="true" className={FIELD_ICON_CLASS} />
                      <input
                        id="onboarding-business"
                        name="organization"
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Business name"
                        required
                        autoComplete="organization"
                        enterKeyHint="next"
                        className={ICON_FIELD_CLASS}
                      />
                    </div>

                    <label htmlFor="onboarding-industry" className="block">
                      <span className="sr-only">Industry</span>
                      <select
                        id="onboarding-industry"
                        name="business_type"
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        className={`${FIELD_BASE_CLASS} px-3.5 cursor-pointer bg-[#0b0e16]/90`}
                      >
                        {BUSINESS_TYPES.map((item) => (
                          <option key={item.value} value={item.value} className="bg-[#090C12] text-white">
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="relative group">
                      <label htmlFor="onboarding-name" className="sr-only">
                        Your name
                      </label>
                      <User aria-hidden="true" className={FIELD_ICON_CLASS} />
                      <input
                        id="onboarding-name"
                        name="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        autoComplete="name"
                        enterKeyHint="done"
                        className={ICON_FIELD_CLASS}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group relative w-full h-10 [@media(pointer:coarse)]:min-h-[44px] rounded-full mt-1 bg-white text-black font-medium text-[13px] tracking-tight flex items-center justify-center gap-2 hover:bg-neutral-100 active:scale-[0.99] transition-all duration-200 shadow-[0_2px_14px_rgba(255,255,255,0.08)] outline-none focus-visible:ring-2 focus-visible:ring-white/80 cursor-pointer disabled:opacity-60 select-none"
                    >
                      <span>{isSubmitting ? "Creating workspace..." : "Enter Workspace"}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                    </button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. EDITORIAL FOOTER NAVIGATION & LEGAL                                    */}
      {/* ========================================================================= */}
      <footer className="relative z-20 w-full px-5 sm:px-10 lg:px-14 py-2.5 sm:py-3 flex items-center justify-center lg:justify-start text-[9.5px] sm:text-[10px] font-mono tracking-[0.22em] uppercase shrink-0 select-none">
        <a
          href="#terms"
          className="text-neutral-300/85 hover:text-white transition-colors font-medium text-center lg:text-left outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded px-1 -mx-1"
        >
          Terms &amp; Conditions
        </a>
      </footer>
    </main>
  );
}
