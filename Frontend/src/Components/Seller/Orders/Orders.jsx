    import React, { useState, useEffect } from "react";
    import api from "../../../API/api";
    import "./Orders.css";
    import SellerProfile from "../SellerProfile/SellerProfile";

    const Orders = () => {
        const [orders, setOrders] = useState([]);
        const [loading, setLoading] = useState(true);
        const [error, setError] = useState("");
        
        const [summary, setSummary] = useState({
            totalOrders: 0,
            pendingOrders: 0,
            processingOrders: 0,
            shippedOrders: 0,
            deliveredOrders: 0,
            cancelledOrders: 0,
            totalRevenue: 0
        });

    // FETCH SELLER ORDERS AND SUMMARY
    useEffect(() => {
        const fetchOrdersData = async () => {

            try {
                setLoading(true);
                setError("");

                const [ordersResponse, summaryResponse] = await Promise.all([
                    api.get("/api/orders/seller/my-orders"),
                    api.get("/api/orders/seller/my-orders/summary")
                ]);

                setOrders(ordersResponse.data);
                setSummary(summaryResponse.data);
            } catch (error) {
                console.error("Error fetching orders:", error);
                setError( error.response?.data?.message || "Unable to fetch orders. Please try again.");
            } finally {
                setLoading(false);
            }
        };
        fetchOrdersData();
    }, []);


        // SEARCH AND FILTER STATES
        const [search, setSearch] = useState("");
        const [statusFilter, setStatusFilter] = useState("All");
        const [paymentFilter, setPaymentFilter] = useState("All");
        const [dateFilter, setDateFilter] = useState("");

        // SELECTED ORDER
        const [selectedOrder, setSelectedOrder] = useState(null);

        // FILTER ORDERS
        const filteredOrders = orders.filter((order) => {

            const matchesSearch =
                order.orderNumber?.toLowerCase().includes(search.toLowerCase()) ||
                order.customerName?.toLowerCase().includes(search.toLowerCase());
            
            const matchesStatus = statusFilter === "All" || order.orderStatus === statusFilter;

            const matchesPayment = paymentFilter === "All" || order.paymentStatus === paymentFilter;

            const matchesDate = dateFilter === "" || order.orderDate?.startsWith(dateFilter);

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPayment &&
                matchesDate
            );
        });

        // ORDER STATUS UPDATE
        const handleStatusChange = async (orderId, newStatus) => {
            try {
                setError("");

                const response = await api.put(`/api/orders/seller/my-orders/${orderId}/status`,
                                { orderStatus: newStatus }
                );

                const updatedOrder = response.data;

                // Update Orders List
                setOrders((prevOrders) =>
                    prevOrders.map((order) =>
                        order.orderId === orderId ? updatedOrder : order
                    )
                );

                // Update Selected Order
                setSelectedOrder(updatedOrder);

                // Refresh Summary
                const summaryResponse = await api.get("/api/orders/seller/my-orders/summary");

                setSummary(summaryResponse.data);
            } catch (error) {
                console.error("Error updating order status:", error);
                setError(error.response?.data?.message || "Unable to update order status.");
            }
        };

        // FORMAT DATE
        const formatDate = (date) => {
            if (!date) return "N/A";

            return new Date(date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric"
            });
        };

        return (

            <div className="seller-orders-page">

                {/* PAGE HEADER */}
                <div className="orders-header">

                    <div>
                        <h1>Orders Management</h1>
                        <p>Manage and track all your customer orders.</p>
                    </div>

                    <div className="orders-header-right">
                        <span className="orders-live-indicator"></span>
                        <span>Order Overview</span>
                    </div>

                    <div className="orders-profile">
                        <SellerProfile />
                    </div>

                </div>

                {/* SUMMARY CARDS */}
                <div className="orders-summary-grid">

                    <div className="order-summary-card total">
                        <div className="summary-icon">📦</div>
                        <div>
                            <p>Total Orders</p>
                            <h2>{summary.totalOrders}</h2>
                        </div>
                    </div>

                    <div className="order-summary-card pending">
                        <div className="summary-icon">⏳</div>
                        <div>
                            <p>Pending Orders</p>
                            <h2>{summary.pendingOrders}</h2>
                        </div>
                    </div>

                    <div className="order-summary-card processing">
                        <div className="summary-icon">🚚</div>
                        <div>
                            <p>Processing Orders</p>
                            <h2>{summary.processingOrders}</h2>
                        </div>
                    </div>

                    <div className="order-summary-card delivered">
                        <div className="summary-icon">✅</div>
                        <div>
                            <p>Delivered Orders</p>
                            <h2>{summary.deliveredOrders}</h2>
                        </div>
                    </div>

                </div>


                {/* ORDERS TABLE SECTION */}
                <div className="orders-table-container">

                    <div className="orders-table-header">

                        <div>
                            <h2>All Orders</h2>
                            <p>View and manage your recent orders.</p>
                        </div>

                        <span className="orders-count">
                            {filteredOrders.length} Orders Found
                        </span>

                    </div>


                    {/* SEARCH AND FILTERS */}
                    <div className="orders-filter-section">

                        <div className="orders-search-box">

                            <span className="search-icon">⌕</span>

                            <input
                                type="text"
                                placeholder="Search Order ID or Customer..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            {search && (
                                <button
                                    type="button"
                                    className="clear-search-btn"
                                    onClick={() => setSearch("")}
                                >
                                    ×
                                </button>
                            )}

                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="PENDING">Pending</option>
                            <option value="PROCESSING">Processing</option>
                            <option value="SHIPPED">Shipped</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>

                        <select
                            value={paymentFilter}
                            onChange={(e) => setPaymentFilter(e.target.value)}
                        >
                            <option value="All">All Payments</option>
                            <option value="PAID">Paid</option>
                            <option value="PENDING">Payment Pending</option>
                        </select>

                        <input
                            type="date"
                            value={dateFilter}
                            onChange={(e) => setDateFilter(e.target.value)}
                            className="orders-date-filter"
                        />


                        <button
                            type="button"
                            className="reset-filters-btn"
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("All");
                                setPaymentFilter("All");
                                setDateFilter("");
                            }}
                        >
                            Reset
                        </button>

                    </div>

                    {/* LOADING AND ERROR */}
                    {loading && (
                        <div className="orders-message">
                            Loading orders...
                        </div>
                    )}

                    {error && (
                        <div className="orders-error">
                            {error}
                        </div>
                    )}

                    {/* TABLE */}
                    <div className="orders-table-wrapper">

                        <table className="orders-table">

                            <thead>
                                <tr>
                                    <th>ORDER ID</th>
                                    <th>CUSTOMER</th>
                                    <th>ORDER DATE</th>
                                    <th>PRODUCT</th>
                                    <th>AMOUNT</th>
                                    <th>PAYMENT</th>
                                    <th>STATUS</th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>

                                {loading ? (
                                    <tr>
                                        <td colSpan="8" className="no-orders">
                                            Loading orders...
                                        </td>
                                    </tr>

                                ) : filteredOrders.length > 0 ? (

                                    filteredOrders.map((order) => (

                                        <tr key={order.orderId}>
                                            <td className="order-id" data-label="Order ID">
                                                #{order.orderNumber}
                                            </td>

                                            <td data-label="Customer">
                                                <div className="customer-info">
                                                    <strong>{order.customerName}</strong>
                                                    <small>{order.customerEmail}</small>
                                                </div>
                                            </td>

                                            <td data-label="Order Date">
                                                {formatDate(order.orderDate)}
                                            </td>

                                            <td data-label="Product">
                                                {order.orderItems?.map((item) => item.productName).join(", ")}
                                            </td>

                                            <td className="order-amount" data-label="Amount">
                                                ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                                            </td>

                                            <td data-label="Payment">
                                                <span className={`payment-badge ${order.paymentStatus.toLowerCase()}`}>
                                                    {order.paymentStatus}
                                                </span>
                                            </td>

                                            <td data-label="Status">
                                                <span className={`order-status-badge ${order.orderStatus.toLowerCase()}`}>
                                                    {order.orderStatus}
                                                </span>
                                            </td>

                                            <td data-label="Action">
                                                <button
                                                    className="view-order-btn"
                                                    onClick={() => setSelectedOrder(order)}
                                                >
                                                    View Details
                                                </button>
                                            </td>
                                        </tr>
                                    ))

                                ) : (

                                    <tr>
                                        <td colSpan="8" className="no-orders">
                                            No orders found.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>


                {/* ORDER DETAILS MODAL */}
                {selectedOrder && (

                    <div
                        className="order-modal-overlay"
                        onClick={() => setSelectedOrder(null)}
                    >

                        <div
                            className="order-details-modal"
                            onClick={(e) => e.stopPropagation()}
                        >

                            <div className="order-modal-header">

                                <div>
                                    <h2>Order Details</h2>
                                    <p>#{selectedOrder.orderNumber}</p>
                                </div>

                                <button
                                    className="close-order-modal"
                                    onClick={() => setSelectedOrder(null)}
                                >
                                    ×
                                </button>

                            </div>


                            <div className="order-modal-body">

                                <div className="order-detail-item">
                                    <span>Customer Name</span>
                                    <strong>{selectedOrder.customerName}</strong>
                                </div>

                                <div className="order-detail-item">
                                    <span>Customer Email</span>
                                    <strong>{selectedOrder.customerEmail}</strong>
                                </div>

                                <div className="order-detail-item">
                                    <span>Customer Phone</span>
                                    <strong>{selectedOrder.customerPhone || "Not Available"}</strong>
                                </div>

                                <div className="order-detail-item">
                                    <span>Shipping Address</span>
                                    <strong>{selectedOrder.shippingAddress || "Not Available"}</strong>
                                </div>

                                <div className="order-detail-item">
                                    <span>Order Date</span>
                                    <strong>{formatDate(selectedOrder.orderDate)}</strong>
                                </div>

                                <div className="order-detail-item">
                                    <span>Products</span>

                                    <div>
                                        {selectedOrder.orderItems?.map((item) => (
                                            <div key={item.orderItemId}>
                                                <strong>{item.productName}</strong>
                                                <p>
                                                    Quantity: {item.quantity} |
                                                    Price: ₹{Number(item.price).toLocaleString("en-IN")}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                </div>

                                <div className="order-detail-item">
                                    <span>Payment Method</span>
                                    <strong>{selectedOrder.paymentMethod}</strong>
                                </div>

                                <div className="order-detail-item">
                                    <span>Payment Status</span>
                                    <strong>{selectedOrder.paymentStatus}</strong>
                                </div>

                                <div className="order-detail-item">
                                    <span>Total Amount</span>
                                    <strong className="modal-order-amount">
                                        ₹{Number(selectedOrder.totalAmount).toLocaleString("en-IN")}
                                    </strong>
                                </div>


                                {/* STATUS UPDATE */}
                                <div className="order-status-update">

                                    <label>Update Order Status</label>

                                    <select
                                        value={selectedOrder.orderStatus}
                                        onChange={(e) =>
                                            handleStatusChange(
                                                selectedOrder.orderId,
                                                e.target.value
                                            )
                                        }
                                        disabled={
                                            selectedOrder.orderStatus === "DELIVERED" ||
                                            selectedOrder.orderStatus === "CANCELLED"
                                        }
                                    >
                                        {selectedOrder.orderStatus === "PENDING" && (
                                            <>
                                                <option value="PENDING">Pending</option>
                                                <option value="PROCESSING">Processing</option>
                                                <option value="CANCELLED">Cancelled</option>
                                            </>
                                        )}

                                        {selectedOrder.orderStatus === "PROCESSING" && (
                                            <>
                                                <option value="PROCESSING">Processing</option>
                                                <option value="SHIPPED">Shipped</option>
                                                <option value="CANCELLED">Cancelled</option>
                                            </>
                                        )}

                                        {selectedOrder.orderStatus === "SHIPPED" && (
                                            <>
                                                <option value="SHIPPED">Shipped</option>
                                                <option value="DELIVERED">Delivered</option>
                                            </>
                                        )}

                                        {selectedOrder.orderStatus === "DELIVERED" && (
                                            <option value="DELIVERED">Delivered</option>
                                        )}

                                        {selectedOrder.orderStatus === "CANCELLED" && (
                                            <option value="CANCELLED">Cancelled</option>
                                        )}
                                    </select>

                                </div>

                            </div>


                            <div className="order-modal-footer">

                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    className="close-details-btn"
                                >
                                    Close
                                </button>

                            </div>

                        </div>

                    </div>

                )}

            </div>

        );

    };

    export default Orders;