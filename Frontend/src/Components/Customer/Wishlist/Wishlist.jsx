import React, { useEffect, useState } from "react";
import api from "../../../API/api";
import "./Wishlist.css";

const Wishlist = () => {

    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Wishlist
    const fetchWishlist = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/wishlist/my-wishlist");

            setWishlist(response.data);

        } catch (error) {
            console.error("Wishlist fetch error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load wishlist. Please login again."
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWishlist();
    }, []);

    // Remove Product
    const removeFromWishlist = async (productId) => {
        try {
            await api.delete(`/api/wishlist/remove/${productId}`);

            setWishlist((prevWishlist) =>
                prevWishlist.filter(
                    (item) => item.productId !== productId
                )
            );

        } catch (error) {
            console.error("Remove wishlist error:", error);
            alert("Unable to remove product from wishlist.");
        }
    };

    if (loading) {
        return <div className="wishlist-message">Loading Wishlist...</div>;
    }

    if (error) {
        return <div className="wishlist-message">{error}</div>;
    }

    return (
        <div className="wishlist-container">

            <h1>My Wishlist</h1>

            <p className="wishlist-subtitle">
                Your favourite products in one place.
            </p>

            {wishlist.length === 0 ? (

                <div className="wishlist-empty">
                    <h2>Your Wishlist is Empty!</h2>
                    <p>Start adding products you love.</p>
                </div>

            ) : (

                <div className="wishlist-grid">

                    {wishlist.map((item) => (

                        <div className="wishlist-card" key={item.wishlistId}>

                            <img
                                src={item.image1Url}
                                alt={item.productName}
                            />

                            <div className="wishlist-card-details">

                                <h3>{item.productName}</h3>

                                <p>{item.category}</p>

                                <h4>₹{item.price}</h4>

                                <p>
                                    {item.stockQuantity > 0
                                        ? "In Stock"
                                        : "Out of Stock"}
                                </p>

                                <button
                                    onClick={() =>
                                        removeFromWishlist(item.productId)
                                    }
                                >
                                    Remove
                                </button>

                            </div>

                        </div>

                    ))}

                </div>
            )}
        </div>
    );
};
export default Wishlist;