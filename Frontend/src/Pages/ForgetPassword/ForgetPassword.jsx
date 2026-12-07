import React, { useState, useEffect, useCallback } from "react";
import api from "../../API/api";
import "./ForgetPassword.css";

const ForgotPassword = () => {

    // Form Data
    const [formData, setFormData] = useState({
        email: "",
        recoveryCode: "",
        captchaCode: "",
        newPassword: "",
        confirmPassword: ""
    });

    // CAPTCHA
    const [captchaId, setCaptchaId] = useState("");
    const [captchaImage, setCaptchaImage] = useState("");
    const [captchaLoading, setCaptchaLoading] = useState(false);

    // Password Visibility
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Loading and Messages
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const fetchCaptcha = useCallback(async () => {

        try {
            setCaptchaLoading(true);
            setError("");

            const response = await api.get("/api/auth/captcha");

            setCaptchaId(response.data.captchaId);
            setCaptchaImage(response.data.captchaImage);

            // Clear previous CAPTCHA input
            setFormData(prev => ({
                ...prev,
                captchaCode: ""
            }));

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to load CAPTCHA. Please try again."
            );

        } finally {
            setCaptchaLoading(false);
        }

    }, []);

    useEffect(() => {
        fetchCaptcha();
    }, [fetchCaptcha]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");
        setMessage("");

        if (formData.newPassword !== formData.confirmPassword) {
            setError("New password and confirm password do not match.");
            return;
        }

        try {
            setLoading(true);
            const response = await api.post("/api/auth/forgot-password", {

                email: formData.email,
                recoveryCode: formData.recoveryCode,
                captchaId: captchaId,
                captchaCode: formData.captchaCode,
                newPassword: formData.newPassword,
                confirmPassword: formData.confirmPassword

            });
            setMessage(response.data.message);
            setFormData({
                email: "",
                recoveryCode: "",
                captchaCode: "",
                newPassword: "",
                confirmPassword: ""
            });
            await fetchCaptcha();
        } catch (error) {
            setError(
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Unable to update password. Please try again."
            );

            await fetchCaptcha();

        } finally {
            setLoading(false);
        }
    };

    return (
    <div className="forgot-password-page">

        <div className="forgot-password-container">

            <div className="forgot-password-header">
                <h2>Reset Your Password</h2>
                <p>
                    Enter your registered details to reset your password.
                </p>
            </div>

            <form onSubmit={handleSubmit}>

                <div className="forgot-form-sections">

                    {/* LEFT SECTION */}
                    <div className="forgot-form-section">

                        <h3>Account Verification</h3>

                        {/* Email */}
                        <div className="forgot-form-group">
                            <label>Email Address</label>

                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your registered email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* Recovery Code */}
                        <div className="forgot-form-group">
                            <label>Recovery Code</label>

                            <input
                                type="text"
                                name="recoveryCode"
                                placeholder="Enter your recovery code"
                                value={formData.recoveryCode}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* CAPTCHA Image */}
                        <div className="forgot-form-group">
                            <label>Security Verification</label>

                            <div className="captcha-container">

                                {captchaImage ? (
                                    <img
                                        src={captchaImage}
                                        alt="CAPTCHA"
                                        className="captcha-image"
                                    />
                                ) : (
                                    <span>
                                        {captchaLoading
                                            ? "Loading CAPTCHA..."
                                            : "CAPTCHA unavailable"}
                                    </span>
                                )}

                                <button
                                    type="button"
                                    className="captcha-refresh-btn"
                                    onClick={fetchCaptcha}
                                    disabled={captchaLoading}
                                >
                                    ↻ Refresh
                                </button>

                            </div>
                        </div>

                    </div>


                    {/* RIGHT SECTION */}
                    <div className="forgot-form-section">

                        <h3>Password Recovery</h3>

                        {/* CAPTCHA Input */}
                        <div className="forgot-form-group">
                            <label>Enter CAPTCHA</label>

                            <input
                                type="text"
                                name="captchaCode"
                                placeholder="Enter CAPTCHA code"
                                value={formData.captchaCode}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* New Password */}
                        <div className="forgot-form-group">
                            <label>New Password</label>

                            <div className="password-input-wrapper">

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="newPassword"
                                    placeholder="Enter new password"
                                    value={formData.newPassword}
                                    onChange={handleChange}
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="forgot-form-group">
                            <label>Confirm Password</label>

                            <div className="password-input-wrapper">

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    placeholder="Confirm new password"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(!showConfirmPassword)
                                    }
                                >
                                    {showConfirmPassword ? "Hide" : "Show"}
                                </button>

                            </div>
                        </div>

                    </div>

                </div>


                {/* Messages */}
                {error && (
                    <div className="forgot-error-message">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="forgot-success-message">
                        {message}
                    </div>
                )}


                {/* Center Update Button */}
                <div className="forgot-form-actions">

                    <button
                        type="submit"
                        className="forgot-submit-btn"
                        disabled={loading || captchaLoading}
                    >
                        {loading ? "Updating Password..." : "UPDATE PASSWORD"}
                    </button>

                </div>

            </form>

        </div>

    </div>
);
}
export default ForgotPassword;