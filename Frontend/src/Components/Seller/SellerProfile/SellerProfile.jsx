import React, { useState, useEffect } from "react";
import "./SellerProfile.css";
import { useNavigate } from "react-router-dom";
import defaultProfile from "../../../assets/default.png";

const SellerProfile = () => {

    const [showProfile, setShowProfile] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [showUpdateForm, setShowUpdateForm] = useState(false);
    const [profileMessage, setProfileMessage] = useState("");
    const [profileMessageType, setProfileMessageType] = useState("");
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordMessageType, setPasswordMessageType] = useState("");
    const navigate = useNavigate();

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

    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (file) {
            setSelectedImage(file);

            const imagePreview = URL.createObjectURL(file);

            setFormData((prev) => ({
                ...prev,
                imageUrl: imagePreview
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setProfileMessage("");
        setProfileMessageType("");

        try {
            const token = localStorage.getItem("access_token");

            // Existing profile image URL
            let imageUrl = seller.imageUrl || "";

            // Upload image only if a new image is selected
            if (selectedImage) {
                const imageFormData = new FormData();
                imageFormData.append("file", selectedImage);

                const uploadResponse = await fetch(
                    "http://localhost:8080/api/images/upload",
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        body: imageFormData
                    }
                );

                const uploadData = await uploadResponse.json();

                if (!uploadResponse.ok) {
                    throw new Error(uploadData.message || "Image upload failed");
                }

                imageUrl = uploadData.imageUrl;
            }

            // Update profile
            const response = await fetch(
                "http://localhost:8080/api/auth/profile",
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: formData.name,
                        email: formData.email,
                        phone: formData.phone,
                        imageUrl: imageUrl
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update profile");
            }

            setSeller((prev) => ({
                ...prev,
                name: data.name,
                email: data.email,
                phone: data.phone,
                imageUrl: data.imageUrl
            }));

            setSelectedImage(null);

            window.dispatchEvent(new Event("profileUpdated"));
            window.dispatchEvent(new Event("authChange"));

            setProfileMessage("Profile updated successfully.");
            setProfileMessageType("success");

            setTimeout(() => {
                setShowUpdateForm(false);
                setProfileMessage("");
                setProfileMessageType("");
            }, 2000);
        }
        catch (err) {
            console.error("Update Profile Error:", err);
            setProfileMessage(err.message || "Something went wrong!");
            setProfileMessageType("error");
        }
    };

    const validatePasswordForm = () => {

        const { currentPassword, newPassword, confirmPassword } = passwordData;

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordMessage("Please fill in all password fields.");
            setPasswordMessageType("error");
            return false;
        }

        if (newPassword === currentPassword) {
            setPasswordMessage("New password must be different from current password.");
            setPasswordMessageType("error");
            return false;
        }

        if (newPassword.length < 6) {
            setPasswordMessage("New password must be at least 6 characters long.");
            setPasswordMessageType("error");
            return false;
        }

        const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*(),.?":{}|<>]).{6,}$/;

        if (!passwordRegex.test(newPassword)) {
            setPasswordMessage("Password must contain at least one number and one special character.");
            setPasswordMessageType("error");
            return false;
        }

        if (newPassword !== confirmPassword) {
            setPasswordMessage("New password and confirm password do not match.");
            setPasswordMessageType("error");
            return false;
        }

        return true;
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        setPasswordMessage("");
        setPasswordMessageType("");

        if (!validatePasswordForm()) {
            return;
        }

        try {
            const token = localStorage.getItem("access_token");
            const response = await fetch("http://localhost:8080/api/auth/change-password", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                })
            });

            const data = await response.json();

            if(!response.ok) {
                throw new Error(data.message || "Failed to change password.");
            }

            //Success message
            setPasswordMessage(data.message || "Password changed successfully.");
            setPasswordMessageType("success");

            //Reset fields
            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            })

            localStorage.removeItem("access_token");
            setShowChangePassword(false);
            setShowProfile(false);
            window.dispatchEvent(new Event("authChange"));
            navigate("/");
        }
        catch(err) {
            console.error("Change Password Error:", err);

            setPasswordMessage(err.message || "Something went wrong");
            setPasswordMessageType("error");
        }
    };

    const [seller, setSeller] = useState({
        name: "Seller",
        userId: "",
        email: "",
        phone: "",
        imageUrl: "",
        status: "",
        createdAt: ""
    });

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        });
    };

    // PROFILE TOGGLE

    const handleProfileClick = () => {
        setShowProfile((prev) => !prev);
    };

    const handleUpdateClick = () => {
    setFormData({
        name: seller.name || "",
        email: seller.email || "",
        phone: seller.phone || "",
        imageUrl: seller.imageUrl || ""
    });

    setSelectedImage(null);
    setShowUpdateForm(true);
};

    // CLOSE PROFILE

    const handleCloseProfile = () => {
        setShowProfile(false);
    };

    useEffect(() => {

        if (showProfile) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };

    }, [showProfile]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect (() => {

        const fetchSellerProfie = async () => {
            setLoading(true);
            setError("");
        

        try {
            const token = localStorage.getItem("access_token");
            const response = await fetch("http://localhost:8080/api/auth/profile", {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if(!response.ok) {
                throw new Error("Failed to fetch seller profile");
            }

            const data = await response.json();

            setSeller({
                name:data.name || "seller",
                userId:data.userId || "",
                email:data.email || "",
                phone:data.phone || "",
                imageUrl:data.imageUrl || "",
                status:data.status || "",
                createdAt:data.createdAt || ""
            });
        }
        catch(err) {
            setError(err.message);
            console.error("Seller Profile Error: ", err);
        }
        finally {
            setLoading(false);
        }
    };

    fetchSellerProfie();
    
}, []);

    return (

        <div className="seller-profile-wrapper">

            {/* PROFILE BUTTON */}

            <button
                className="seller-profile-trigger"
                onClick={handleProfileClick}
            >

                <div className="seller-profile-avatar">
                    <img
                        src={seller.imageUrl || defaultProfile}
                        alt="Seller"
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = defaultProfile;
                        }}
                    />
                </div>

                <div className="seller-profile-trigger-info">

                   {loading ? (
                        <h3>Loading profile...</h3>
                    ) : error ? (
                        <h3>Profile unavailable</h3>
                    ) : (
                        <h3>{seller.name}</h3>
                    )}
                   
                </div>

            </button>


           {/* PROFILE DRAWER */}

            {showProfile && (

                <>

                    {/* OVERLAY */}

                    <div
                        className="seller-profile-overlay"
                        onClick={handleCloseProfile}
                    ></div>


                    {/* PROFILE CARD */}

                    <aside className="seller-profile-drawer">

                        {/* PROFILE DETAILS */}

                        <div className="seller-profile-details">

                           <div className="seller-profile-avatar-section">

                               <div className="seller-profile-large-avatar">
                                    <img
                                        src={seller.imageUrl || defaultProfile}
                                        alt="Seller"
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = defaultProfile;
                                        }}
                                    />
                                </div>

                                <button
                                    className="seller-profile-close"
                                    onClick={handleCloseProfile}
                                >
                                    &times;
                                </button>

                            </div>

                            <h3>{seller.name}</h3>

                            {/* SELLER ID */}

                            <div className="seller-profile-info-item">

                                <span>Seller ID</span>
                                <strong>
                                    {seller.userId ? `SEL${String(seller.userId).padStart(4, "0")}` : "—"}
                                </strong>
                            </div>


                            {/* EMAIL */}

                            <div className="seller-profile-info-item">

                                <span>Email Address</span>
                                <strong>{seller.email || "—"}</strong>

                            </div>


                            {/* PHONE */}

                            <div className="seller-profile-info-item">

                                <span>Contact Number</span>
                                <strong>{seller.phone || "—"}</strong>

                            </div>


                            {/* STATUS */}

                            <div className="seller-profile-info-item">

                                <span>Account Status</span>

                                <strong className="seller-profile-status">
                                    {seller.status || "—"}
                                </strong>

                            </div>


                            {/* CREATED DATE */}

                            <div className="seller-profile-info-item">

                                <span>Member Since</span>
                                <strong>{formatDate(seller.createdAt || "—")}</strong>

                            </div>

                        </div>


                        {/* PROFILE ACTIONS */}

                        <div className="seller-profile-actions">

                            <button
                                className="seller-update-info-btn"
                                onClick={handleUpdateClick}
                            >
                                Update Information
                            </button>

                            <button
                                className="seller-change-password-btn"
                                onClick={() => setShowChangePassword(true)}
                            >
                                Change Password
                            </button>

                        </div>

                    </aside>

                    {showUpdateForm && (
                        <div className="seller-update-form-overlay">

                            <div className="seller-update-form">

                                <h2>Update Profile</h2>
                                <p>Update your personal information</p>

                                <form onSubmit={handleSubmit}>

                                    {profileMessage && (
                                        <div className={`seller-profile-message ${profileMessageType}`}>
                                            {profileMessage}
                                        </div>
                                    )}

                                    {/* Profile Image */}
                                    <div className="seller-update-image">
                                        <img src={formData.imageUrl || seller.imageUrl || defaultProfile}
                                            alt="Seller Profile"
                                            onError={(e) => {
                                                e.currentTarget.onerror = null;
                                                e.currentTarget.src = defaultProfile;
                                            }}
                                        />

                                         <label htmlFor="seller-profile-image">
                                            Change Image
                                        </label>

                                         <input
                                            type="file"
                                            id="seller-profile-image"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                    </div>

                                    {/* Name */}
                                    <div className="seller-update-field">
                                        <label>Name</label>
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) =>
                                                setFormData({ ...formData, name: e.target.value })
                                            }
                                        />
                                    </div>

                                    {/* Email */}
                                    <div className="seller-update-field">
                                        <label>Email</label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({ ...formData, email: e.target.value })
                                            }
                                        />
                                    </div>

                                    {/* Phone */}
                                    <div className="seller-update-field">
                                        <label>Phone</label>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) =>
                                                setFormData({ ...formData, phone: e.target.value })
                                            }
                                        />
                                    </div>

                                    {/* Buttons */}
                                    <div className="seller-update-form-actions">

                                        <button
                                            type="button"
                                            className="seller-update-cancel"
                                            onClick={() => setShowUpdateForm(false)}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="seller-update-save"
                                        >
                                            Save Changes
                                        </button>

                                    </div>

                                </form>

                            </div>

                        </div>
                    )}

                    {/* CHANGE PASSWORD MODAL */}

                    {showChangePassword && (
                        <div className="seller-password-overlay">

                            <div className="seller-password-modal">

                                <h2>Change Password</h2>
                                <p>Update your account password to keep your account secure.</p>

                                <form onSubmit={handlePasswordSubmit}>

                                    {passwordMessage && (
                                        <div className={`seller-password-message ${passwordMessageType}`}>
                                            {passwordMessage}
                                        </div>
                                    )}

                                    {/* Current Password */}
                                    <div className="seller-password-field">
                                        <label>Current Password</label>
                                        <input
                                            type="password"
                                            placeholder="Enter current password"
                                            value={passwordData.currentPassword}
                                            onChange={(e) =>
                                                setPasswordData({
                                                    ...passwordData,
                                                    currentPassword: e.target.value
                                                })
                                            }
                                        />
                                    </div>

                                    {/* New Password */}
                                    <div className="seller-password-field">
                                        <label>New Password</label>
                                        <input
                                            type="password"
                                            placeholder="Enter new password"
                                            value={passwordData.newPassword}
                                            onChange={(e) =>
                                                setPasswordData({
                                                    ...passwordData,
                                                    newPassword: e.target.value
                                                })
                                            }
                                        />
                                    </div>

                                    {/* Confirm Password */}
                                    <div className="seller-password-field">
                                        <label>Confirm New Password</label>
                                        <input
                                            type="password"
                                            placeholder="Confirm new password"
                                            value={passwordData.confirmPassword}
                                            onChange={(e) =>
                                                setPasswordData({
                                                    ...passwordData,
                                                    confirmPassword: e.target.value
                                                })
                                            }
                                        />
                                    </div>

                                    {/* Buttons */}
                                    <div className="seller-password-actions">

                                        <button
                                            type="button"
                                            className="seller-password-cancel"
                                            onClick={() => setShowChangePassword(false)}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="submit"
                                            className="seller-password-submit"
                                        >
                                            Change Password
                                        </button>

                                    </div>

                                </form>

                            </div>

                        </div>
                    )}

                </>

            )}

        </div>

    );

};

export default SellerProfile;