import React, { useContext } from "react";
import { Link } from "react-router-dom";
import { ShopContext } from "../../../Context/ShopContext";
import "./Item.css";

const Item = (props) => {

    const { getProductOffer } = useContext(ShopContext);

    const offer = getProductOffer(props.id);

    const originalPrice = Number(props.new_price);

    const discountedPrice = offer
        ? Number(offer.discountedPrice)
        : originalPrice;

    return (
        <Link to={`/product/${props.id}`} className="item-link">

            <div className="item">

                {offer && (
                    <span className="item-offer-badge">
                        {offer.discountPercentage}% OFF
                    </span>
                )}

                <img src={props.image} alt={props.name} />

                <p>{props.name}</p>

                <div className="item-prices">

                    {offer ? (
                        <>
                            <div className="item-price-new">
                                Rs. {discountedPrice.toLocaleString("en-IN")}
                            </div>

                            <div className="item-price-old">
                                Rs. {originalPrice.toLocaleString("en-IN")}
                            </div>
                        </>
                    ) : (
                        <div className="item-price-new">
                            Rs. {originalPrice.toLocaleString("en-IN")}
                        </div>
                    )}

                </div>

            </div>

        </Link>
    );
};

export default Item;