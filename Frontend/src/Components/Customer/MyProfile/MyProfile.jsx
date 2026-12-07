import React, { useEffect, useState } from "react";
import api from "../../../API/api";
import "./MyProfile.css";
import defaultProfile from "../../../assets/default.png";

const MyProfile = () => {

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showUpdateForm, setShowUpdateForm] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileMessageType, setProfileMessageType] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordMessageType, setPasswordMessageType] = useState("");
    const [passwordLoading, setPasswordLoading] = useState(false);

    const [recoveryCode, setRecoveryCode] = useState("");
    const [recoveryLoading, setRecoveryLoading] = useState(false);
    const [recoveryMessage, setRecoveryMessage] = useState("");
    const [recoveryMessageType, setRecoveryMessageType] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        imageUrl: ""
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    useEffect(() => {

        const fetchProfile = async () => {
            try {
                const response = await api.get("/api/auth/profile");
                setProfile(response.data);
            } catch (error) {
                console.error("Profile Fetch Error:", error);
                setError("Unable to load profile information.");
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();

    }, []);

    // OPEN UPDATE PROFILE FORM
    const handleUpdateProfile = () => {

        setFormData({
            name: profile.name || "",
            email: profile.email || "",
            phone: profile.phone || "",
            imageUrl: profile.imageUrl || ""
        });

        setSelectedImage(null);
        setProfileMessage("");
        setProfileMessageType("");

        setShowUpdateForm(true);
    }

    // SAVE UPDATED PROFILE
    const handleSaveProfile = async (e) => {
        setProfileLoading(true);
        e.preventDefault();

        setProfileMessage("");
        setProfileMessageType("");

        try {
            let imageUrl = profile.imageUrl;

            // Step 1: Upload selected image to Cloudinary
            if (selectedImage) {
                const imageData = new FormData();
                imageData.append("file", selectedImage);

                const uploadResponse = await api.post("/api/images/upload", imageData);
                imageUrl = uploadResponse.data.imageUrl;
            }

            // Step 2: Update profile information in database
            const response = await api.put("/api/auth/profile", {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                imageUrl: imageUrl
            });

            // Step 3: Update frontend profile data
            setProfile((prev) => ({
                ...prev,
                ...response.data,
                imageUrl: imageUrl
            }));

            // Step 4: Update form data
            setFormData((prev) => ({
                ...prev,
                imageUrl: imageUrl
            }));

            setSelectedImage(null);
            window.dispatchEvent(new Event("profileUpdated"));
            setProfileMessage(response.data.message || "Profile updated successfully.");

            setProfileMessageType("success");
            setShowUpdateForm(false);
        } catch (error) {
            console.error("Update Profile Error:", error);
            setProfileMessage(error.response?.data?.message || "Unable to update profile. Please try again.");
            setProfileMessageType("error");
        } finally {
            setProfileLoading(false);
        }
    };

    // Change Password
    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPasswordMessage("");
        setPasswordMessageType("");

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordMessage("New password and confirm password do not match.");
            setPasswordMessageType("error");
            return;
        }

        try {
            setPasswordLoading(true);
            const response = await api.put("/api/auth/change-password", {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            setPasswordMessage(response.data.message || "Password changed successfully.");
            setPasswordMessageType("success");
            setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
        } catch (error) {
            console.error("Change Password Error:", error);
            setPasswordMessage(error.response?.data?.message || "Unable to change password. Please try again.");
            setPasswordMessageType("error");
        } finally {
            setPasswordLoading(false);
        }
    }

    // Generate Recovery Code
    const handleGenerateRecoveryCode = async () => {

        try {
            setRecoveryLoading(true);
            setRecoveryCode("");
            setRecoveryMessage("");
            setRecoveryMessageType("");

            const response = await api.post("/api/auth/generate-recovery-code");
            setRecoveryCode(response.data.recoveryCode);
            setRecoveryMessage(response.data.message);
            setRecoveryMessageType("success");
        } catch (error) {
            console.error("Recovery Code Error:", error);
            setRecoveryMessage(error.response?.data?.message || "Unable to generate recovery code. Please try again.");
            setRecoveryMessageType("error");
        } finally {
            setRecoveryLoading(false);
        }
    };

    // copy recovery code to clipboard
    const handleCopyRecoveryCode = async () => {

        try {
            await navigator.clipboard.writeText(recoveryCode);
            setRecoveryMessage("Recovery code copied successfully.");
            setRecoveryMessageType("success");
        } catch (error) {
            console.error("Copy Recovery Code Error:", error);
            setRecoveryMessage("Failed to copy recovery code.");
            setRecoveryMessageType("error");
        }
    };

    if (loading) {
        return <div className="my-profile-message">Loading profile...</div>;
    }

    if (error) {
        return <div className="my-profile-error">{error}</div>;
    }

    if (!profile) {
        return <div className="my-profile-message">Profile not found.</div>;
    }

    return (
        <div className="my-profile-page">

            <div className="my-profile-layout">

                {/* LEFT SIDE - PASSWORD RECOVERY */}

                <div className="recovery-code-card">

                    <div className="recovery-code-header">

                        <div className="recovery-code-icon">
                            🔐
                        </div>

                        <div>
                            <h3>Your Password Recovery Code</h3>
                            <p>
                                Save this code safely. You'll need it to
                                reset your password if forgotten.
                            </p>
                        </div>

                    </div>

                    <button type="button" className="generate-recovery-btn"
                        onClick={handleGenerateRecoveryCode} disabled={recoveryLoading}
                    >
                        {recoveryLoading
                            ? "Generating..."
                            : recoveryCode
                                ? "Generate New Recovery Code"
                                : "Generate Recovery Code"}
                    </button>

                    {/* RECOVERY CODE DISPLAY */}

                    {recoveryCode && (

                        <div className="recovery-code-display">

                            <label>Your Recovery Code</label>

                            <div className="recovery-code-value">
                                {recoveryCode}
                            </div>

                            <button
                                type="button"
                                className="copy-recovery-btn"
                                onClick={handleCopyRecoveryCode}
                            >
                                Copy Recovery Code
                            </button>

                            <p>
                                Save this code safely. It will not be displayed again.
                            </p>

                        </div>

                    )}

                    {/* SUCCESS / ERROR MESSAGE */}

                    {recoveryMessage && (

                        <p className={`recovery-message ${recoveryMessageType}`}>
                            {recoveryMessage}
                        </p>

                    )}

                </div>

                {/* RIGHT SIDE - MY PROFILE */}

                <div className="my-profile-card">

                    <div className="my-profile-header">
                        <div className="my-profile-avatar">
                            <img
                                src={profile.imageUrl || defaultProfile}
                                alt="Profile"
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = defaultProfile;
                                }}
                            />
                        </div>

                        <h1>My Profile</h1>
                        <p>Manage your account information</p>
                    </div>

                    {/* FIRST ROW */}
                    <div className="my-profile-details">

                        <div className="profile-detail-item">
                            <label>User ID</label>
                            <p>
                                {profile.userId
                                    ? `CUS${String(profile.userId).padStart(4, "0")}`
                                    : "—"}
                            </p>
                        </div>

                        <div className="profile-detail-item">
                            <label>Name</label>
                            <p>{profile.name || "—"}</p>
                        </div>

                    </div>

                    {/* SECOND ROW */}
                    <div className="my-profile-details">

                        <div className="profile-detail-item">
                            <label>Phone Number</label>
                            <p>{profile.phone || "—"}</p>
                        </div>

                        <div className="profile-detail-item">
                            <label>Email Address</label>
                            <p>{profile.email || "—"}</p>
                        </div>

                    </div>

                    {/* THIRD ROW */}
                    <div className="my-profile-details">

                        <div className="profile-detail-item">
                            <label>Created Date</label>
                            <p>
                                {profile.createdAt
                                    ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "long",
                                        year: "numeric"
                                    })
                                    : "—"}
                            </p>
                        </div>

                        <div className="profile-detail-item">
                            <label>Account Status</label>
                            <p className="profile-status">
                                {profile.status || "—"}
                            </p>
                        </div>

                    </div>

                    {/* PROFILE ACTIONS */}
                    <div className="my-profile-actions">

                        <button
                            className="update-profile-btn"
                            onClick={handleUpdateProfile}
                        >
                            Update Profile Information
                        </button>

                        <button
                            className="change-password-btn"
                            onClick={() => setShowChangePassword(true)}
                        >
                            Change Password
                        </button>

                    </div>

                    {/* UPDATE PROFILE MODAL */}
                    {showUpdateForm && (
                        <div className="profile-modal-overlay">

                            <div className="profile-modal">

                                {/* MODAL HEADER */}

                                <div className="profile-modal-header">
                                    <h2>Update Profile Information</h2>

                                    <button type="button" className="profile-modal-close"
                                        onClick={() => setShowUpdateForm(false)}
                                    >
                                        &times;
                                    </button>
                                </div>

                                <form onSubmit={handleSaveProfile}>

                                    {/* PROFILE IMAGE */}
                                    <div className="update-profile-image">

                                        <div className="update-image-preview">
                                            <img
                                                src={formData.imageUrl || defaultProfile}
                                                alt="Profile"
                                                onError={(e) => {
                                                    e.currentTarget.onerror = null;
                                                    e.currentTarget.src = defaultProfile;
                                                }}
                                            />
                                        </div>

                                        <label htmlFor="profileImage" className="change-photo-label">
                                            Change Profile Photo
                                        </label>

                                        <input type="file" id="profileImage" className="profile-file-input" accept="image/*"
                                            onChange={(e) => {
                                                const file = e.target.files[0];

                                                if (file) {
                                                    setSelectedImage(file);
                                                    setFormData({ ...formData, imageUrl: URL.createObjectURL(file) });
                                                }
                                            }}
                                        />

                                    </div>

                                    {/* NAME */}
                                    <div className="profile-form-group">
                                        <label>Full Name</label>

                                        <input type="text" value={formData.name} placeholder="Enter your name" required
                                            onChange={(e) =>
                                                setFormData({ ...formData, name: e.target.value })
                                            }
                                        />
                                    </div>

                                    {/* EMAIL */}
                                    <div className="profile-form-group">
                                        <label>Email Address</label>

                                        <input type="email" value={formData.email} placeholder="Enter your email" required
                                            onChange={(e) =>
                                                setFormData({ ...formData, email: e.target.value })
                                            }
                                        />
                                    </div>

                                    {/* PHONE */}
                                    <div className="profile-form-group">
                                        <label>Phone Number</label>

                                        <input type="tel" value={formData.phone} placeholder="Enter your phone number" required
                                            onChange={(e) =>
                                                setFormData({ ...formData, phone: e.target.value })
                                            }
                                        />
                                    </div>

                                    {profileMessage && (
                                        <p className={`password-message ${profileMessageType}`}>
                                            {profileMessage}
                                        </p>
                                    )}

                                    {/* BUTTONS */}
                                    <div className="profile-form-actions">
                                        <button type="button" className="profile-cancel-btn"
                                            onClick={() => setShowUpdateForm(false)}
                                        >
                                            Cancel
                                        </button>

                                        <button type="submit" className="profile-save-btn" disabled={profileLoading}>
                                            {profileLoading ? "Saving..." : "Save Changes"}
                                        </button>
                                    </div>

                                </form>

                            </div>

                        </div>
                    )}

                    {/* CHANGE PASSWORD MODAL */}
                    {showChangePassword && (
                        <div className="profile-modal-overlay">
                            <div className="profile-modal">

                                {/* MODAL HEADER */}
                                <div className="profile-modal-header">
                                    <h2>Change Password</h2>

                                    <button type="button" className="profile-modal-close"
                                        onClick={() => setShowChangePassword(false)}
                                    >
                                        &times;
                                    </button>
                                </div>

                                {/* PASSWORD FORM */}
                                <form onSubmit={handleChangePassword}>

                                    <div className="profile-form-group">
                                        <label>Current Password</label>

                                        <input type="password" placeholder="Enter current password" value={passwordData.currentPassword} required
                                            onChange={(e) =>
                                                setPasswordData({ ...passwordData, currentPassword: e.target.value })
                                            }
                                        />
                                    </div>

                                    <div className="profile-form-group">
                                        <label>New Password</label>

                                        <input type="password" placeholder="Enter new password" value={passwordData.newPassword} required
                                            onChange={(e) =>
                                                setPasswordData({ ...passwordData, newPassword: e.target.value })
                                            }
                                        />
                                    </div>

                                    <div className="profile-form-group">
                                        <label>Confirm New Password</label>

                                        <input type="password" placeholder="Confirm new password" value={passwordData.confirmPassword} required
                                            onChange={(e) =>
                                                setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                                            }
                                        />
                                    </div>

                                    {passwordMessage && (
                                        <p className={`password-message ${passwordMessageType}`}>
                                            {passwordMessage}
                                        </p>
                                    )}

                                    {/* BUTTONS */}

                                    <div className="profile-form-actions">
                                        <button type="button" className="profile-cancel-btn"
                                            onClick={() => setShowChangePassword(false)}
                                        >
                                            Cancel
                                        </button>

                                        <button type="submit" className="profile-save-btn" disabled={passwordLoading}>
                                            {passwordLoading ? "Updating..." : "Update Password"}
                                        </button>
                                    </div>

                                </form>
                            </div>
                        </div>
                    )}

                </div>

            </div>

        </div>
    );
};

export default MyProfile;