import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../../API/api";
import defaultProfile from "../../../assets/default.png";
import "./ReviewsSlider.css";

const ReviewsSlider = () => {

    const [reviews, setReviews] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            const response = await api.get("/api/reviews");

            const latestReviews = [...response.data]
                .sort((a, b) =>
                    new Date(b.createdAt) - new Date(a.createdAt)
                );

            setReviews(latestReviews);

        } catch (error) {
            console.error("Error fetching reviews:", error);
        }
    };

    const nextReview = () => {
        setCurrentIndex((prev) =>
            prev >= reviews.length - 1 ? 0 : prev + 1
        );
    };

    const previousReview = () => {
        setCurrentIndex((prev) =>
            prev <= 0 ? reviews.length - 1 : prev - 1
        );
    };

    const visibleReviews = reviews.length > 0
        ? Array.from(
            { length: Math.min(4, reviews.length) },
            (_, i) => reviews[(currentIndex + i) % reviews.length]
        )
        : [];

    return (
        <section className="home-reviews">

            <div className="home-reviews-heading">
                <span>CUSTOMER STORIES</span>
                <h2>What Our Customers Say</h2>
                <p>
                    Real experiences from our SmartShop customers.
                </p>
            </div>

            <div className="home-reviews-container">

                {reviews.length > 0 ? (
                    <>
                        {reviews.length > 4 && (
                            <button
                                className="review-slider-btn"
                                onClick={previousReview}
                                aria-label="Previous reviews"
                            >
                                &#10094;
                            </button>
                        )}

                        <div className="home-reviews-grid">

                            {visibleReviews.map((review) => (
                                <div
                                    className="home-review-card"
                                    key={review.reviewId}
                                >

                                    <div className="home-review-stars">
                                        {"★".repeat(review.rating)}
                                        <span>
                                            {"☆".repeat(5 - review.rating)}
                                        </span>
                                    </div>

                                    <p className="home-review-text">
                                        "{review.review}"
                                    </p>

                                    <div className="home-review-customer">

                                        <img
                                            src={review.imageUrl || defaultProfile}
                                            alt={review.customerName}
                                            onError={(e) => {
                                                e.currentTarget.src = defaultProfile;
                                            }}
                                        />

                                        <div>
                                            <h4>{review.customerName}</h4>
                                            <span>Verified Customer</span>
                                        </div>

                                    </div>

                                </div>
                            ))}

                        </div>

                        {reviews.length > 4 && (
                            <button
                                className="review-slider-btn"
                                onClick={nextReview}
                                aria-label="Next reviews"
                            >
                                &#10095;
                            </button>
                        )}
                    </>
                ) : (
                    <div className="no-reviews">
                        <h3>Be Our First Reviewer!</h3>
                        <p>
                            Your shopping experience matters to us.
                            Share your feedback with SmartShop.
                        </p>
                    </div>
                )}

            </div>

            <div className="home-review-action">

                <p>
                    Have you shopped with us? Share your experience!
                </p>

                <Link to="/reviews" className="write-review-btn">
                    Write a Review
                </Link>

            </div>

        </section>
    );
};

export default ReviewsSlider;