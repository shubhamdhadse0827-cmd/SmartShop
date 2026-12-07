import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShopContext } from "../Context/ShopContext";
import api from "../API/api";
import "./Product.css";

const Product = () => {
    const navigate = useNavigate();
    const { productID } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedImage, setSelectedImage] = useState("");
    const [isWishlisted, setIsWishlisted] = useState(false);
    const { addToCart } = useContext(ShopContext);
    const [offer, setOffer] = useState(null);

    // Custom notification
    const [toast, setToast] = useState({show: false, message: "", type: "success"});

    // Custom Toast Function
    const showToast = (message, type = "success") => {

        setToast({show: true, message, type});

        setTimeout(() => {
            setToast({
                show: false,
                message: "",
                type: "success"
            });
        }, 3000);
    };

    useEffect(() => {
        const fetchProduct = async () => {

            try {
                setLoading(true);
                setError("");

                // Fetch Product Details
                const response = await api.get(`/api/products/${productID}`);
                setProduct(response.data);
                setSelectedImage(response.data.image1Url);

                // Fetch Product Offer
                try {
                    const offerResponse = await api.get(`/api/product-offers/product/${productID}`);
                    setOffer(offerResponse.data);
                } catch(offerError) {
                    setOffer(null);
                    console.log("No active offer available for this product.");
                }

                // Check Wishlist Status
                const token = localStorage.getItem("access_token");

                if (token) {
                    try {
                        const wishlistResponse = await api.get("/api/wishlist/my-wishlist");

                        const alreadyAdded = wishlistResponse.data.some(
                            (item) => Number(item.productId) === Number(response.data.productId));

                        setIsWishlisted(alreadyAdded);
                    } catch (wishlistError) {
                        console.error("Wishlist Status Error:", wishlistError);
                        setIsWishlisted(false);
                    }
                } else {
                    setIsWishlisted(false);
                }
            } catch (error) {
                console.error("Product Fetch Error:", error);
                setError("Unable to load product details.");
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [productID]);

    // ADD / REMOVE FROM WISHLIST
    const handleWishlist = async () => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            navigate("/loginSignup");
            return;
        }

        try {
            if (isWishlisted) {
                await api.delete(`/api/wishlist/remove/${product.productId}`);
                setIsWishlisted(false);
                showToast("Product removed from Wishlist!", "success");
            } else {
                await api.post("/api/wishlist/add", {productId: product.productId});
                setIsWishlisted(true);
                showToast("Product added to Wishlist!", "success");
            }
        } catch (error) {
            console.error("Wishlist Error:", error);
            showToast(error.response?.data?.message || "Unable to update Wishlist.", "error");
        }
    };

    // ADD TO CART
    const handleAddToCart = () => {
        if (!product || product.stockQuantity <= 0) {
            showToast("This product is currently out of stock.", "error");
            return;
        }

        addToCart(product.productId);
        showToast("Product added to cart successfully!", "success");
    };

    // BUY NOW
    const handleBuyNow = () => {
        const token = localStorage.getItem("access_token");

        if (!token) {
            navigate("/loginSignup");
            return;
        }

        if (!product || product.stockQuantity <= 0) {
            showToast("This product is currently out of stock.", "error");
            return;
        }

        addToCart(product.productId);
        showToast("Product added! Redirecting to cart...", "success");

        setTimeout(() => {
            navigate("/cart");
        }, 700);
    };

    if (loading) {
        return <h2>Loading product details...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    if (!product) {
        return <h2>Product not found!</h2>;
    }

    return (
        <div className="product-details">

            {/* CUSTOM TOAST NOTIFICATION */}
            {toast.show && (

                <div className={`product-toast ${toast.type}`}>
                    <span className="toast-icon">
                        {toast.type === "success" ? "✓" : "!"}
                    </span>
                    <span>{toast.message}</span>
                </div>
            )}

            <div className="product-images">

                <div className="product-main-image">
                    <img src={selectedImage} alt={product.productName} />

                    <button className={`wishlist-heart ${isWishlisted ? "active" : ""}`}
                        onClick={handleWishlist} title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                        {isWishlisted ? "♥" : "♡"}
                    </button>
                </div>

                <div className="product-thumbnails">
                    {product.image1Url && (
                        <img
                            className={
                                selectedImage === product.image1Url
                                    ? "active"
                                    : ""
                            }
                            src={product.image1Url} alt="Product 1"
                            onClick={() => setSelectedImage(product.image1Url)}
                        />
                    )}

                    {product.image2Url && (
                        <img
                            className={
                                selectedImage === product.image2Url
                                    ? "active"
                                    : ""
                            }
                            src={product.image2Url} alt="Product 2"
                            onClick={() => setSelectedImage(product.image2Url)}
                        />
                    )}

                    {product.image3Url && (
                        <img
                            className={
                                selectedImage === product.image3Url
                                    ? "active"
                                    : ""
                            }
                            src={product.image3Url} alt="Product 3"
                            onClick={() => setSelectedImage(product.image3Url)}
                        />
                    )}
                </div>

            </div>

            <div className="product-info">

                <h1>{product.productName}</h1>

                {offer ? (
                    <div className="product-offer-details">
                        <div className="offer-badge">
                            {offer.discountPercentage}% OFF
                        </div>

                        <div className="product-price-section">
                            <h2 className="discounted-price">
                                ₹ {offer.discountedPrice}
                            </h2>

                            <span className="original-price">
                                ₹ {offer.productPrice}
                            </span>
                        </div>

                        {offer.description && (
                            <p className="offer-description">
                                {offer.description}
                            </p>
                        )}

                        <p className="offer-expiry">
                            Offer valid till: {new Date(offer.expiryDate).toLocaleDateString("en-IN")}
                        </p>
                    </div>
                ) : (
                    <h2>₹ {product.price}</h2>
                )}

                <p>{product.description}</p>
                <p>Category: {product.category}</p>

                <p>
                    Availability: {
                        product.stockQuantity > 0
                            ? "In Stock"
                            : "Out of Stock"
                    }
                </p>

                <div className="product-buttons">
                    <button className="add-to-cart-btn" onClick={handleAddToCart}
                        disabled={product.stockQuantity <= 0}
                    >
                        Add To Cart
                    </button>

                    <button className="buy-now-btn" onClick={handleBuyNow}
                        disabled={product.stockQuantity <= 0}
                    >
                        Buy Now
                    </button>

                    <button className="cancel-btn" onClick={() => navigate(-1)}>
                        Cancel
                    </button>
                </div>

            </div>

        </div>
    );
};
export default Product;