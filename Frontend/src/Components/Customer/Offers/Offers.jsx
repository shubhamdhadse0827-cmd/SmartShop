import React from "react";
import "./Offers.css";
import exclusive from "../../../assets/Offer.png";
import { useNavigate } from "react-router-dom";

const Offers = () => {

    const navigate = useNavigate();

    return (
        <div className="offers">

            <div className="offers-left">

                <span className="offers-tag">
                    ✨ SPECIAL DEALS
                </span>

                <h1>
                    Exclusive
                    <br />
                    Offers For You
                </h1>

                <p className="offers-subtitle">
                    Discover amazing deals on your favourite products.
                </p>

                <div className="offers-highlight">
                    <span>Save More.</span>
                    <span>Shop More.</span>
                </div>

                <button onClick={() => navigate("/offers")}>
                    Explore Offers
                    <span> → </span>
                </button>

            </div>

            <div className="offers-right">

                <div className="offers-image-bg"></div>

                <img
                    src={exclusive}
                    alt="Exclusive SmartShop Offers"
                />

            </div>

        </div>
    );
};

export default Offers;