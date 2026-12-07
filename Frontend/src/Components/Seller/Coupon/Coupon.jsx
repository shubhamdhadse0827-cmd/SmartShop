import React, { useEffect, useState } from "react";
import api from "../../../API/api";
import "./Coupon.css";

const Coupons = () => {

    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        couponCode: "",
        description: "",
        discountPercentage: "",
        minimumOrderAmount: "",
        maximumDiscount: "",
        startDate: "",
        expiryDate: ""
    });

    // Fetch Seller Coupons
    const fetchCoupons = async () => {
        try {
            const response = await api.get("/api/coupons/my-coupons");
            setCoupons(response.data);
        } catch (error) {
            console.error("Coupon Fetch Error:", error);
            setError("Unable to load coupons.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    // Handle Input Changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Create Coupon
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        try {
            const payload = {
                ...formData,
                discountPercentage: Number(formData.discountPercentage),
                minimumOrderAmount: Number(formData.minimumOrderAmount),
                maximumDiscount: formData.maximumDiscount
                    ? Number(formData.maximumDiscount)
                    : null,
                startDate: formData.startDate,
                expiryDate: formData.expiryDate
            };

            await api.post("/api/coupons/create", payload);

            setMessage("Coupon created successfully!");

            setFormData({
                couponCode: "",
                description: "",
                discountPercentage: "",
                minimumOrderAmount: "",
                maximumDiscount: "",
                startDate: "",
                expiryDate: ""
            });

            fetchCoupons();

        } catch (error) {
            console.error("Coupon Create Error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to create coupon."
            );
        }
    };

    return (
        <div className="seller-coupons">

            <div className="coupons-header">
                <div>
                    <h1>Coupon Management</h1>
                    <p>Create and manage your store coupons.</p>
                </div>
            </div>

            {/* CREATE COUPON FORM */}
            <div className="coupon-form-container">

                <h2>Create New Coupon</h2>

                {message && (
                    <p className="coupon-success">{message}</p>
                )}

                {error && (
                    <p className="coupon-error">{error}</p>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="coupon-form-grid">

                        <div className="coupon-field">
                            <label>Coupon Code</label>
                            <input
                                type="text"
                                name="couponCode"
                                placeholder="Example: SAVE20"
                                value={formData.couponCode}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="coupon-field">
                            <label>Discount Percentage (%)</label>
                            <input
                                type="number"
                                name="discountPercentage"
                                placeholder="20"
                                min="0.01"
                                max="100"
                                step="0.01"
                                value={formData.discountPercentage}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="coupon-field">
                            <label>Minimum Order Amount (₹)</label>
                            <input
                                type="number"
                                name="minimumOrderAmount"
                                placeholder="500"
                                min="0"
                                step="0.01"
                                value={formData.minimumOrderAmount}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="coupon-field">
                            <label>Maximum Discount (₹)</label>
                            <input
                                type="number"
                                name="maximumDiscount"
                                placeholder="200"
                                min="0.01"
                                step="0.01"
                                value={formData.maximumDiscount}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="coupon-field full-width">
                            <label>Description</label>
                            <input
                                type="text"
                                name="description"
                                placeholder="Get 20% discount on your order"
                                value={formData.description}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="coupon-field">
                            <label>Start Date</label>
                            <input
                                type="datetime-local"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="coupon-field">
                            <label>Expiry Date</label>
                            <input
                                type="datetime-local"
                                name="expiryDate"
                                value={formData.expiryDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                    </div>

                    <button type="submit" className="create-coupon-btn">
                        Create Coupon
                    </button>

                </form>

            </div>

            {/* COUPON LIST */}
            <div className="coupon-list-container">

                <h2>My Coupons</h2>

                {loading ? (
                    <p>Loading coupons...</p>
                ) : coupons.length === 0 ? (
                    <p className="empty-coupons">
                        No coupons created yet.
                    </p>
                ) : (

                    <div className="coupon-table-wrapper">

                        <table className="coupon-table">

                            <thead>
                                <tr>
                                    <th>Coupon Code</th>
                                    <th>Discount</th>
                                    <th>Minimum Order</th>
                                    <th>Maximum Discount</th>
                                    <th>Expiry Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>

                                {coupons.map((coupon) => (

                                    <tr key={coupon.couponId}>

                                        <td className="coupon-code">
                                            {coupon.couponCode}
                                        </td>

                                        <td>
                                            {coupon.discountPercentage}%
                                        </td>

                                        <td>
                                            ₹{coupon.minimumOrderAmount}
                                        </td>

                                        <td>
                                            {coupon.maximumDiscount
                                                ? `₹${coupon.maximumDiscount}`
                                                : "No Limit"}
                                        </td>

                                        <td>
                                            {new Date(coupon.expiryDate)
                                                .toLocaleDateString("en-IN")}
                                        </td>

                                        <td>
                                            <span className={
                                                coupon.active
                                                    ? "coupon-status active"
                                                    : "coupon-status inactive"
                                            }>
                                                {coupon.active ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

        </div>
    );
};

export default Coupons;