import React, {useState, useEffect} from "react";
import api from "../../../API/api";
import "./StoreSettings.css";
import SellerProfile from "../SellerProfile/SellerProfile";

const StoreSettings = () => {

    const [storeData, setStoreData] = useState({
        storeName: "",
        storeEmail: "",
        storePhone: "",
        storeDescription: "",
        tagline: "",
        storeStatus: "ACTIVE",
        acceptingOrders: true
    });

    const fetchStoreInfo = async () => {
        try {
            const response = await api.get("/api/store/my-store");
            const data = response.data;

            setStoreData ({
                storeName: data.name || "",
                storeEmail: data.email || "",
                storePhone: data.phone || "",
                storeDescription: data.description || "",
                tagline: data.tagline || "",
                storeStatus: data.status || "ACTIVE",
                acceptingOrders: data.acceptingOrders ?? true
            });
            setBannerPreview(data.bannerUrl || "");
            setBannerUrl(data.bannerUrl || "");
            console.log("Store Info: ", data);
        }
        catch(err) {
            console.log("Store fetch error: ", err);
        }
    };

    const [bannerPreview, setBannerPreview] = useState("");
    const [message, setMessage] = useState("");
    const [bannerUrl, setBannerUrl] = useState("");

    useEffect(() => {
        fetchStoreInfo();
    }, []);

    // Handle Input Changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setStoreData(prev => ({
            ...prev,
            [name]: value
        }));

        setMessage("");
    };

    // Handle Banner Upload
    const handleBannerChange = async (e) => {
        const file = e.target.files[0];

        if (!file){
            return;
        } 

        // Show Preview
        setBannerPreview(URL.createObjectURL(file));
        setMessage("Uploading banner...");

        try {

            const formData = new FormData();
            formData.append("file", file);

            // Store Banner Upload API
            const response = await api.post(
                "/api/images/store-banner-upload",
                formData
            );

            // Get Cloudinary URL
            const uploadedImageUrl = response.data.imageUrl;
            setBannerUrl(uploadedImageUrl);
            setMessage("Banner uploaded successfully!");
            console.log("Uploaded Banner URL:", uploadedImageUrl);
        }
        catch (err) {
            console.log("Banner Upload Error:", err);
            setMessage("Banner upload failed!");
        }
    };

    // Handle Order Availability
    const handleAvailability = () => {
        setStoreData(prev => ({
            ...prev,
            acceptingOrders: !prev.acceptingOrders
        }));

        setMessage("");
    };

    // Handle Form Submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await api.post("/api/store", {
                name: storeData.storeName,
                email: storeData.storeEmail,
                phone: storeData.storePhone,
                description: storeData.storeDescription,
                tagline: storeData.tagline,
                bannerUrl: bannerUrl
            });
            console.log("Store Saved: ", response.data);
            setMessage("Store settings saved successfully!");
        }
        catch(err) {
            console.log("Store Save Error: ", err);
            setMessage("Failed to save store settings!");
        }
    };

    return (
        <div className="store-settings-page">

            {/* PAGE HEADER */}
            <div className="settings-header">
                <div>
                    <h1>Store Settings</h1>
                    <p>Manage and personalize your store.</p>
                </div>

                <SellerProfile />
            </div>

            <form onSubmit={handleSubmit}>

                {/* 1. STORE INFORMATION */}
                <div className="settings-card">

                    <div className="settings-card-header">
                        <div>
                            <h2>Store Information</h2>
                            <p>Let customers know about your store.</p>
                        </div>
                    </div>

                    <div className="settings-form-grid">

                        {/* STORE NAME */}
                        <div className="settings-input-group">
                            <label>Store Name <span>*</span></label>
                            <input
                                type="text"
                                name="storeName"
                                value={storeData.storeName}
                                onChange={handleChange}
                                placeholder="e.g. Shubham Fashion"
                                required
                            />
                            <small>Your store's name displayed to customers.</small>
                        </div>

                        {/* STORE EMAIL */}
                        <div className="settings-input-group">
                            <label>Store Email <span>*</span></label>
                            <input
                                type="email"
                                name="storeEmail"
                                value={storeData.storeEmail}
                                onChange={handleChange}
                                placeholder="store@example.com"
                                required
                            />
                            <small>Email customers can use to contact you.</small>
                        </div>

                        {/* STORE PHONE */}
                        <div className="settings-input-group">
                            <label>Store Phone <span>*</span></label>
                            <input
                                type="tel"
                                name="storePhone"
                                value={storeData.storePhone}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                                required
                            />
                            <small>Contact number for store-related queries.</small>
                        </div>

                        {/* STORE DESCRIPTION */}
                        <div className="settings-input-group full-width">
                            <label>Store Description <span className="optional-label">(Optional)</span></label>
                            <textarea
                                name="storeDescription"
                                value={storeData.storeDescription}
                                onChange={handleChange}
                                placeholder="Describe your store and the products you offer..."
                                rows="3"
                            />
                            <small>A short introduction to your store.</small>
                        </div>

                    </div>

                </div>


                {/* 2. STORE BRANDING */}
                <div className="settings-card">

                    <div className="settings-card-header">
                        <div>
                            <h2>Store Branding</h2>
                            <p>Give your store its own identity.</p>
                        </div>
                    </div>

                    {/* STORE BANNER */}
                    <div className="banner-upload-section">

                        <label>Store Banner <span className="optional-label">(Optional)</span></label>

                        <div className="banner-preview">

                            {bannerPreview ? (
                                <img src={bannerPreview} alt="Store Banner" />
                            ) : (
                                <div className="banner-placeholder">
                                    <span>+</span>
                                    <p>Upload a cover image for your store</p>
                                    <small>Wide landscape image recommended</small>
                                </div>
                            )}

                        </div>

                        <label className="image-upload-btn">
                            {bannerPreview ? "Change Banner" : "Choose Banner"}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleBannerChange}
                            />
                        </label>

                        <small>Choose an image that represents your store.</small>

                    </div>

                    {/* STORE TAGLINE */}
                    <div className="settings-form-grid">

                        <div className="settings-input-group full-width">
                            <label>Store Tagline <span className="optional-label">(Optional)</span></label>
                            <input
                                type="text"
                                name="tagline"
                                value={storeData.tagline}
                                onChange={handleChange}
                                placeholder="e.g. Quality you love, prices you trust."
                            />
                            <small>A catchy line that describes your store.</small>
                        </div>

                    </div>

                </div>


                {/* 3. STORE AVAILABILITY */}
                <div className="settings-card">

                    <div className="settings-card-header">
                        <div>
                            <h2>Store Availability</h2>
                            <p>Manage when customers can shop from your store.</p>
                        </div>
                    </div>

                    {/* STORE STATUS */}
                    <div className="availability-item">

                        <div>
                            <h3>Store Status</h3>
                            <p>Make your store active or temporarily close it.</p>
                        </div>

                        <select
                            name="storeStatus"
                            value={storeData.storeStatus}
                            onChange={handleChange}
                            className="availability-select"
                        >
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Temporarily Closed</option>
                        </select>

                    </div>

                    {/* ACCEPT ORDERS */}
                    <div className="availability-item">

                        <div>
                            <h3>Accept New Orders</h3>
                            <p>Turn off to pause incoming orders.</p>
                        </div>

                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={storeData.acceptingOrders}
                                onChange={handleAvailability}
                            />
                            <span className="toggle-slider"></span>
                        </label>

                    </div>

                    <div className={`store-status-message ${
                        storeData.acceptingOrders ? "available" : "unavailable"
                    }`}>
                        {storeData.acceptingOrders
                            ? "Your store is ready to receive new orders."
                            : "New orders are currently paused."
                        }
                    </div>

                </div>


                {/* SAVE SETTINGS */}
                <div className="settings-save-section">

                    {message && (
                        <p className="settings-message">{message}</p>
                    )}

                    <button type="submit" className="save-settings-btn">
                        Save Settings
                    </button>

                </div>

            </form>

        </div>
    );
};

export default StoreSettings;
