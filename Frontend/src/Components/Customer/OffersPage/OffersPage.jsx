import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../API/api";
import "./OffersPage.css";

const OffersPage = () => {

    const navigate = useNavigate();

    const [offers, setOffers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const fetchOffers = async () => {
            try {
                const response = await api.get("/api/product-offers/active");
                setOffers(response.data);
            } catch (error) {
                console.error("Offers Fetch Error:", error);
                setOffers([]);
            } finally {
                setLoading(false);
            }
        };

        fetchOffers();

    }, []);

    return (
        <div className="offers-page">

            {/* PAGE HEADER */}

            <div className="offers-page-header">

                <span className="offers-page-tag">
                    ✨ SPECIAL DEALS FOR YOU
                </span>

                <h1>
                    Discover Amazing Offers
                </h1>

                <p>
                    Grab the best deals on your favourite products.
                    Shop more and save more!
                </p>

            </div>

            {/* LOADING */}

            {loading ? (

                <div className="offers-message">
                    <h3>Loading amazing offers...</h3>
                </div>

            ) : offers.length === 0 ? (

                <div className="offers-message">
                    <h3>No active offers available right now.</h3>
                    <p>Please check back later for exciting deals!</p>
                </div>

            ) : (

                <div className="offers-container">

                    {offers.map((offer) => (

                        <div className="offer-card" key={offer.offerId}>

                            {/* PRODUCT IMAGE */}

                            <div className="offer-image-container">

                                <span className="offer-discount-badge">
                                    {offer.discountPercentage}% OFF
                                </span>

                                <img
                                    src={offer.image1Url}
                                    alt={offer.productName}
                                />

                            </div>

                            {/* PRODUCT INFORMATION */}

                            <div className="offer-card-content">

                                <h2>{offer.productName}</h2>

                                <p className="offer-card-description">
                                    {offer.description}
                                </p>

                                {/* PRICE */}

                                <div className="offer-prices">

                                    <span className="offer-new-price">
                                        ₹{offer.discountedPrice}
                                    </span>

                                    <span className="offer-old-price">
                                        ₹{offer.productPrice}
                                    </span>

                                </div>

                                {/* SHOP BUTTON */}

                                <button
                                    className="offer-shop-btn"
                                    onClick={() => navigate(`/product/${offer.productId}`)}
                                >
                                    Shop Now →
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
};

export default OffersPage;