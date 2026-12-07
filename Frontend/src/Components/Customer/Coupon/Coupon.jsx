import React, { useEffect, useState } from "react";
import api from "../../../API/api";
import "./Coupon.css";

const Coupons = () => {

    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchCoupons();
    }, []);

    const fetchCoupons = async () => {
        try {
            const response = await api.get("/api/coupons/active");
            setCoupons(response.data);
        } catch (error) {
            console.error("Fetch Coupons Error:", error);
            setError("Unable to load coupons.");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="coupons-loading">Loading coupons...</div>;
    }

    return (
        <div className="customer-coupons">

            <h2>Available Coupons</h2>
            <p className="coupons-subtitle">
                Grab exciting discounts on your purchases!
            </p>

            {error && <p className="coupon-error">{error}</p>}

            {!error && coupons.length === 0 && (
                <div className="no-coupons">
                    No active coupons available right now.
                </div>
            )}

            <div className="customer-coupon-grid">

                {coupons.map((coupon) => (
                    <div className="customer-coupon-card" key={coupon.couponId}>

                        <div className="coupon-discount">
                            {coupon.discountPercentage}% OFF
                        </div>

                        <h3>{coupon.couponCode}</h3>

                        <p>{coupon.description}</p>

                        <div className="coupon-details">
                            <span>
                                Minimum Order: ₹{coupon.minimumOrderAmount}
                            </span>

                            {coupon.maximumDiscount && (
                                <span>
                                    Maximum Discount: ₹{coupon.maximumDiscount}
                                </span>
                            )}
                        </div>

                        <div className="coupon-validity">
                            Valid Till:{" "}
                            {new Date(coupon.expiryDate).toLocaleDateString("en-IN")}
                        </div>

                    </div>
                ))}

            </div>

        </div>
    );
};

export default Coupons;