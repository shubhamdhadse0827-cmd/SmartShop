import React, { useState } from "react";
import TrackingTimeline from "./TrackOrders";

const OrderCard = ({ order }) => {

    const [showTrack, setShowTrack] = useState(false);

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    const formatStatus = (status) => {
        if (!status) return "Unknown";

        return status.charAt(0) + status.slice(1).toLowerCase();
    };

    const statusClass = order.orderStatus?.toLowerCase() || "pending";

    return (
        <div className="order-card">

            {/* ORDER HEADER */}

            <div className="order-header">

                <div>
                    <span className="order-label">ORDER ID</span>
                    <h3>{order.orderNumber || `SS-${order.orderId}`}</h3>
                </div>

                <span className={`order-status ${statusClass}`}>
                    {formatStatus(order.orderStatus)}
                </span>

            </div>

            {/* ORDER INFORMATION */}

            <div className="order-info">

                <div className="order-info-item">
                    <span>Order Date</span>
                    <strong>{formatDate(order.orderDate)}</strong>
                </div>

                <div className="order-info-item">
                    <span>Payment Method</span>
                    <strong>{order.paymentMethod || "N/A"}</strong>
                </div>

                <div className="order-info-item">
                    <span>Payment Status</span>
                    <strong>{formatStatus(order.paymentStatus)}</strong>
                </div>

                <div className="order-info-item">
                    <span>Total Amount</span>
                    <strong className="order-total">
                        ₹{Number(order.totalAmount || 0).toFixed(2)}
                    </strong>
                </div>

            </div>

            {/* PRODUCT DETAILS */}

            <div className="order-products">

                {order.orderItems?.map((item) => (

                    <div className="order-product" key={item.orderItemId}>

                        <img
                            src={item.productImage || "/placeholder.png"}
                            alt={item.productName}
                        />

                        <div className="order-product-details">
                            <h4>{item.productName}</h4>
                            <p>Quantity: {item.quantity}</p>
                            <p>Price: ₹{Number(item.price || 0).toFixed(2)}</p>
                        </div>

                        <strong className="product-subtotal">
                            ₹{Number(item.subtotal || 0).toFixed(2)}
                        </strong>

                    </div>

                ))}

            </div>

            {/* SHIPPING ADDRESS */}

            <div className="order-address">
                <span>Delivery Address</span>
                <p>{order.shippingAddress || "Address not available"}</p>
            </div>

            {/* FOOTER */}

            <div className="order-footer">

                <button
                    className="track-order-btn"
                    onClick={() => setShowTrack(!showTrack)}
                >
                    {showTrack ? "Hide Tracking" : "Track Order"}
                    <span>{showTrack ? "▲" : "▼"}</span>
                </button>

            </div>

            {/* TRACKING TIMELINE */}

            {showTrack && (
                <TrackingTimeline status={order.orderStatus} />
            )}

        </div>
    );
};

export default OrderCard;