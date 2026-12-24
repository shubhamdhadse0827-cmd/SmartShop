import React, { useEffect, useState } from "react";
import api from "../../../API/api";
import OrderCard from "./OrderCard";
import "./All.css";

const MyOrders = () => {

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchMyOrders();
    }, []);

    const fetchMyOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/api/orders/customer/my-orders");

            setOrders(response.data || []);

        } catch (error) {
            console.error("Error fetching orders:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load your orders. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="orders-container">
                <div className="orders-loading">
                    <div className="orders-spinner"></div>
                    <p>Loading your orders...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="orders-container">
                <div className="orders-error">
                    <h3>Something went wrong!</h3>
                    <p>{error}</p>
                    <button onClick={fetchMyOrders}>
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="orders-container">

            <div className="orders-page-header">
                <div>
                    <h2>My Orders</h2>
                    <p>Track and manage all your purchases.</p>
                </div>

                <div className="orders-count">
                    {orders.length} {orders.length === 1 ? "Order" : "Orders"}
                </div>
            </div>

            {orders.length === 0 ? (

                <div className="empty-orders">
                    <div className="empty-orders-icon">🛍️</div>

                    <h3>No Orders Yet!</h3>

                    <p>
                        You haven't placed any orders yet.
                        Place your first order to start tracking
                        your purchases here.
                    </p>

                    <button
                        className="start-shopping-btn"
                        onClick={() => window.location.href = "/"}
                    >
                        Start Shopping
                    </button>
                </div>

            ) : (

                <div className="orders-list">
                    {orders.map((order) => (
                        <OrderCard
                            key={order.orderId}
                            order={order}
                        />
                    ))}
                </div>

            )}

        </div>
    );
};

export default MyOrders;