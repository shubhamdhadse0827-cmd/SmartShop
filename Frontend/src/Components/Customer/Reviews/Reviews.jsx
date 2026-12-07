import React, { useState } from "react";
import "./Reviews.css";
import api from "../../../API/api";

const Reviews = () => {

    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [reviewText, setReviewText] = useState("");

    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const isLoggedIn = !!localStorage.getItem("access_token");

    const handleSubmit = async (e) => {
     
        e.preventDefault();
        setMessage("");

        if (!isLoggedIn) {
            setMessage("Please login before submitting your review.");
            setMessageType("error");
            return;
        }

        if (rating === 0) {
            setMessage("Please select your rating.");
            setMessageType("error");
            return;
        }

        if (!reviewText.trim()) {
            setMessage("Please write your experience.");
            setMessageType("error");
            return;
        }

        try {
            setSubmitting(true);

            await api.post("/api/reviews", {
                rating,
                review: reviewText.trim()
            });

            setMessage("Thank you! Your review has been submitted successfully.");
            setMessageType("success");

            setRating(0);
            setHoverRating(0);
            setReviewText("");

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
            setMessageType("error");

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="write-review-page">

            <div className="write-review-container">

                <div className="write-review-left">

                    <span className="review-small-heading">
                        YOUR FEEDBACK MATTERS
                    </span>

                    <h1>
                        Share Your
                        <span> Experience.</span>
                    </h1>

                    <p>
                        Your opinion helps us improve SmartShop and provide
                        a better shopping experience for everyone.
                    </p>

                    <div className="review-benefit">
                        <span>✓</span>
                        Your feedback helps us grow.
                    </div>

                    <div className="review-benefit">
                        <span>✓</span>
                        Help other customers make better choices.
                    </div>

                    <div className="review-benefit">
                        <span>✓</span>
                        Every opinion makes a difference.
                    </div>

                    <div className="review-decoration">
                        <span>★★★★★</span>
                        <p>We value your experience!</p>
                    </div>

                </div>


                <div className="write-review-form-card">

                    <div className="review-form-title">
                        <h2>Write a Review</h2>
                        <p>Tell us about your SmartShop experience.</p>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <label>How would you rate us?</label>

                        <div className="review-stars-input">

                            {[1, 2, 3, 4, 5].map((star) => (

                                <button
                                    type="button"
                                    key={star}
                                    className={
                                        star <= (hoverRating || rating)
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                >
                                    ★
                                </button>

                            ))}

                        </div>

                        <div className="rating-caption">
                            {rating === 0
                                ? "Select your rating"
                                : rating === 5
                                    ? "Excellent!"
                                    : rating === 4
                                        ? "Very Good!"
                                        : rating === 3
                                            ? "Good"
                                            : rating === 2
                                                ? "Fair"
                                                : "Needs Improvement"}
                        </div>

                        <label htmlFor="reviewText">
                            Your Feedback
                        </label>

                        <textarea
                            id="reviewText"
                            placeholder="Share your shopping experience with us..."
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            maxLength={150}
                            rows={5}
                        />
                        

                        <div className="review-character-count">
                            <span>Maximum 500 characters</span>
                            <span>{reviewText.length}/500</span>
                        </div>

                        {message && (
                            <div className={`review-form-message ${messageType}`}>
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="review-submit-button"
                            disabled={submitting}
                        >
                            {submitting ? "Submitting..." : "Submit Review →"}
                        </button>

                        {!isLoggedIn && (
                            <p className="review-login-message">
                                Please login to share your feedback.
                            </p>
                        )}

                    </form>

                </div>

            </div>

        </div>
    );
};

export default Reviews;