
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaLock,
    FaUser,
    FaEye,
    FaEyeSlash,
    FaEnvelope,
} from "react-icons/fa";

import "../Style/Admin/login.css";

const API_URL = "https://api.a2eimmo.ma/api";
const ADMIN_EMAIL = "a2eimmoo@gmail.com";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [code, setCode] = useState("");

    const [step, setStep] = useState("login");
    const [showPassword, setShowPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [loading, setLoading] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);

    const [resendCountdown, setResendCountdown] = useState(0);

    // ========================================
    // CHECK EXISTING SESSION
    // ========================================

    useEffect(() => {
        let mounted = true;

        const checkAuthentication = async () => {
            try {
                const response = await fetch(`${API_URL}/auth/me`, {
                    credentials: "include",
                    cache: "no-store",
                });

                const data = await response.json();

                if (
                    mounted &&
                    response.ok &&
                    data.authenticated === true
                ) {
                    navigate("/admin", { replace: true });
                    return;
                }
            } catch (err) {
                console.error("Authentication check error:", err);
            } finally {
                if (mounted) {
                    setCheckingAuth(false);
                }
            }
        };

        checkAuthentication();

        return () => {
            mounted = false;
        };
    }, [navigate]);

    // ========================================
    // RESEND COUNTDOWN
    // ========================================

    useEffect(() => {
        if (resendCountdown <= 0) return;

        const timer = setTimeout(() => {
            setResendCountdown((current) => current - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [resendCountdown]);

    // ========================================
    // PASSWORD LOGIN
    // ========================================

    
const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
                email: email.trim(),
                password,
            }),
        });

        const data = await response.json();

        // DEBUG: inspect the actual login response
        console.log("LOGIN STATUS:", response.status);
        console.log("LOGIN RESPONSE:", data);
        console.log("OTP REQUIRED:", data.otpRequired);

        if (!response.ok) {
            setError(data.message || "Connexion impossible.");
            return;
        }

        if (data.otpRequired === true) {
            setStep("otp");
            setPassword("");
            setCode("");
            setError("");
            setSuccess(
                "Un code de vérification a été envoyé à votre adresse e-mail."
            );
            setResendCountdown(data.retryAfter || 60);
            return;
        }

        setError(
            "Le serveur a répondu sans confirmer que la vérification OTP est requise."
        );

    } catch (err) {
        console.error("Login error:", err);
        setError("Impossible de contacter le serveur.");
    } finally {
        setLoading(false);
    }
};


    // ========================================
    // VERIFY OTP
    // ========================================

    const handleVerifyOtp = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!/^\d{6}$/.test(code)) {
            setError("Veuillez saisir les 6 chiffres du code.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/verify-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify({ code }),
            });

            const data = await response.json();
            console.log("LOGIN RESPONSE:", data);
console.log("OTP REQUIRED:", data.otpRequired);

            if (!response.ok) {
                setError(data.message || "Code incorrect.");
                return;
            }

            if (data.authenticated === true) {
                navigate("/admin", { replace: true });
            } else {
                setError("La vérification a échoué.");
            }
        } catch (err) {
            console.error("OTP verification error:", err);
            setError("Impossible de contacter le serveur.");
        } finally {
            setLoading(false);
        }
    };

    // ========================================
    // RESEND OTP
    // ========================================

    const handleResendOtp = async () => {
        if (resendCountdown > 0 || loading) return;

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/resend-otp`, {
                method: "POST",
                credentials: "include",
            });

            const data = await response.json();

            if (!response.ok) {
                setError(data.message || "Impossible de renvoyer le code.");

                if (data.retryAfter) {
                    setResendCountdown(data.retryAfter);
                }

                return;
            }

            setSuccess("Un nouveau code a été envoyé.");
            setCode("");
            setResendCountdown(data.retryAfter || 60);
        } catch (err) {
            console.error("Resend OTP error:", err);
            setError("Impossible de contacter le serveur.");
        } finally {
            setLoading(false);
        }
    };

    // ========================================
    // RETURN TO LOGIN
    // ========================================

    const returnToLogin = async () => {
        if (loading) return;

        setError("");
        setSuccess("");
        setCode("");
        setPassword("");
        setStep("login");
        setResendCountdown(0);

        try {
            await fetch(`${API_URL}/auth/logout`, {
                method: "POST",
                credentials: "include",
            });
        } catch (err) {
            console.error("Could not clear login cookies:", err);
        }
    };

    // ========================================
    // LOADING
    // ========================================

    if (checkingAuth) {
        return (
            <main className="admin-login-page">
                <div className="admin-login-checking">
                    Vérification de la session...
                </div>
            </main>
        );
    }

    // ========================================
    // PAGE
    // ========================================

    return (
        <main className="admin-login-page">

            <section className="admin-login-visual">
                <div className="admin-login-overlay"></div>

                <div className="admin-login-brand">
                    <span>A2E</span>
                    <small>IMMOBILIER</small>
                </div>

                <div className="admin-login-quote">
                    <span className="admin-login-label">
                        ESPACE ADMINISTRATION
                    </span>

                    <h1>
                        Gérez votre
                        <br />
                        <em>immobilier.</em>
                    </h1>

                    <p>
                        Gérez vos propriétés, vos offres et
                        les informations de votre agence
                        depuis votre espace d'administration.
                    </p>
                </div>
            </section>

            <section className="admin-login-form-section">
                <div className="admin-login-form-container">

                    <div className="admin-login-mobile-brand">
                        <span>A2E</span>
                        <small>IMMOBILIER</small>
                    </div>

                    <div className="admin-login-heading">
                        <span className="admin-section-label">
                            BIENVENUE
                        </span>

                        <h2>Connexion</h2>

                        <p>
                            Connectez-vous à votre espace d'administration.
                        </p>
                    </div>

                    {/* ORIGINAL LOGIN FORM */}

                    <form
                        className="admin-login-form"
                        onSubmit={handleLogin}
                    >
                        <div className="admin-input-group">
                            <label htmlFor="admin-email">
                                Adresse e-mail
                            </label>

                            <div className="admin-input-wrapper">
                                <FaUser className="admin-input-icon" />

                                <input
                                    id="admin-email"
                                    type="email"
                                    value={email}
                                    placeholder="Votre adresse e-mail"
                                    onChange={(event) =>
                                        setEmail(event.target.value)
                                    }
                                    autoComplete="username"
                                    disabled={step === "otp"}
                                    required
                                />
                            </div>
                        </div>

                        <div className="admin-input-group">
                            <label htmlFor="admin-password">
                                Mot de passe
                            </label>

                            <div className="admin-input-wrapper">
                                <FaLock className="admin-input-icon" />

                                <input
                                    id="admin-password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Votre mot de passe"
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(event.target.value)
                                    }
                                    autoComplete="current-password"
                                    disabled={step === "otp"}
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword((current) => !current)
                                    }
                                    aria-label={
                                        showPassword
                                            ? "Masquer le mot de passe"
                                            : "Afficher le mot de passe"
                                    }
                                    disabled={step === "otp"}
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>

                        {error && step === "login" && (
                            <div className="admin-login-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="admin-login-button"
                            disabled={loading || step === "otp"}
                        >
                            <span>
                                {loading
                                    ? "Vérification..."
                                    : "Continuer"}
                            </span>

                            <span className="admin-login-button-arrow">
                                →
                            </span>
                        </button>
                    </form>

                    {/* OTP POPUP - SAME FILE, SAME LOGIN PAGE */}

                    {step === "otp" && (
                        <div
                            className="admin-otp-overlay"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="admin-otp-title"
                        >
                            <div className="admin-otp-popup">

                                <div className="admin-otp-icon">
                                    <FaEnvelope />
                                </div>

                                <span className="admin-section-label">
                                    VÉRIFICATION DE SÉCURITÉ
                                </span>

                                <h2 id="admin-otp-title">
                                    Vérifiez votre identité
                                </h2>

                                <p className="admin-otp-description">
                                    Nous avons envoyé un code de vérification
                                    à six chiffres à :
                                </p>

                                <strong className="admin-otp-email">
                                    {email}
                                </strong>

                                <form onSubmit={handleVerifyOtp}>

                                    <div className="admin-input-group">
                                        <label htmlFor="admin-otp">
                                            Code de vérification
                                        </label>

                                        <div className="admin-input-wrapper">
                                            <FaLock className="admin-input-icon" />

                                            <input
                                                id="admin-otp"
                                                type="text"
                                                inputMode="numeric"
                                                autoComplete="one-time-code"
                                                placeholder="000000"
                                                value={code}
                                                onChange={(event) => {
                                                    setCode(
                                                        event.target.value
                                                            .replace(/\D/g, "")
                                                            .slice(0, 6)
                                                    );
                                                    setError("");
                                                }}
                                                maxLength={6}
                                                autoFocus
                                                required
                                            />
                                        </div>

                                        <small className="admin-otp-hint">
                                            Le code expire après 5 minutes.
                                        </small>
                                    </div>

                                    {error && (
                                        <div className="admin-login-error">
                                            {error}
                                        </div>
                                    )}

                                    {success && (
                                        <div className="admin-login-success">
                                            {success}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        className="admin-login-button"
                                        disabled={loading || code.length !== 6}
                                    >
                                        <span>
                                            {loading
                                                ? "Vérification..."
                                                : "Confirmer le code"}
                                        </span>

                                        <span className="admin-login-button-arrow">
                                            →
                                        </span>
                                    </button>
                                </form>

                                <div className="admin-otp-actions">
                                    <button
                                        type="button"
                                        className="admin-otp-resend"
                                        onClick={handleResendOtp}
                                        disabled={
                                            loading || resendCountdown > 0
                                        }
                                    >
                                        {resendCountdown > 0
                                            ? `Renvoyer le code dans ${resendCountdown}s`
                                            : "Renvoyer le code"}
                                    </button>

                                    <button
                                        type="button"
                                        className="admin-otp-back"
                                        onClick={returnToLogin}
                                        disabled={loading}
                                    >
                                        Retour à la connexion
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="admin-login-footer">
                        <span>A2E IMMOBILIER</span>
                        <span className="admin-login-separator">•</span>
                        <span>Administration</span>
                    </div>

                </div>
            </section>
        </main>
    );
}

export default Login;
