import React from "react";

const TrackingTimeline = ({ status }) => {

    const trackingSteps = [
        {
            key: "PENDING",
            title: "Order Placed",
            description: "Your order has been successfully placed."
        },
        {
            key: "PROCESSING",
            title: "Processing",
            description: "Your order is being prepared."
        },
        {
            key: "SHIPPED",
            title: "Shipped",
            description: "Your order is on its way."
        },
        {
            key: "DELIVERED",
            title: "Delivered",
            description: "Your order has been delivered successfully."
        }
    ];

    const currentStatus = status?.toUpperCase();

    const currentIndex = trackingSteps.findIndex(
        step => step.key === currentStatus
    );

    if (currentStatus === "CANCELLED") {
        return (
            <div className="tracking-container cancelled-tracking">
                <div className="tracking-step cancelled">
                    <div className="tracking-icon">✕</div>

                    <div className="tracking-content">
                        <h4>Order Cancelled</h4>
                        <p>This order has been cancelled.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="tracking-container">

            <h4 className="tracking-heading">
                Order Tracking
            </h4>

            <div className="tracking-timeline">

                {trackingSteps.map((step, index) => {

                    const completed = currentIndex >= index;

                    return (
                        <div
                            className={`tracking-step ${
                                completed ? "completed" : ""
                            }`}
                            key={step.key}
                        >

                            <div className="tracking-icon">
                                {completed ? "✓" : index + 1}
                            </div>

                            <div className="tracking-content">
                                <h4>{step.title}</h4>
                                <p>{step.description}</p>
                            </div>

                        </div>
                    );
                })}

            </div>

        </div>
    );
};

export default TrackingTimeline;