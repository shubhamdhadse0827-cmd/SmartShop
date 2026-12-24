import React, { useState, useEffect } from "react";
import api from "../../../API/api";
import "./Dashboard.css";
import { Link } from "react-router-dom";
import SellerProfile from "../SellerProfile/SellerProfile";

const Dashboard = () => {
    const [totalProducts, setTotalProducts] = useState(0);
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(true);

    const [orderSummary, setOrderSummary] = useState({
        totalOrders: 0,
        pendingOrders: 0,
        processingOrders: 0,
        shippedOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0,
        totalRevenue: 0
    }); 

    const [salesPeriod, setSalesPeriod] = useState("week");
    const [salesData, setSalesData] = useState([]);
    const [salesLoading, setSalesLoading] = useState(true);

    const [recoveryCode, setRecoveryCode] = useState("");
    const [recoveryLoading, setRecoveryLoading] = useState(false);
    const [recoveryMessage, setRecoveryMessage] = useState("");
    const [copied, setCopied] = useState(false);

    const stats = [
        {
            title: "Total Products",
            value: totalProducts,
            change: "Live",
            icon: "📦"
        },
        {
            title: "Total Orders",
            value: orderSummary.totalOrders,
            change: "Live",
            icon: "🛒"
        },
        {
            title: "Pending Orders",
            value: orderSummary.pendingOrders,
            change: "Live",
            icon: "⏳"
        },
        {
            title: "Total Revenue",
            value: `₹${Number(orderSummary.totalRevenue).toLocaleString("en-IN")}`,
            change: "Live",
            icon: "💰"
        }
    ];
    
    useEffect(() => {
        const fetchTotalProducts = async () => {
            try {
                const response = await api.get("/api/products/my-products/count");
                setTotalProducts(response.data);
            } catch (error) {
                console.error("Error fetching total products:", error);
            }
        };

        const fetchOrderSummary = async () => {
            try {
                const response = await api.get("/api/orders/seller/my-orders/summary");
                setOrderSummary(response.data);
            } catch(error) {
                console.error("Error fetching order summary:", error);
            }
        };

        const fetchRecentOrders = async () => {
            try {
                const response = await api.get("/api/orders/seller/my-orders");

                const sortedOrders = [...response.data].sort(
                    (a, b) => new Date(b.orderDate) - new Date(a.orderDate)
                );

                setOrders(sortedOrders.slice(0, 5));

            } catch (error) {
                console.error("Error fetching recent orders:", error);
                setOrders([]);
            } finally {
                setOrdersLoading(false);
            }
        };

        fetchTotalProducts();
        fetchOrderSummary();
        fetchRecentOrders();
    }, []);

    const fetchSalesData = async () => {
        setSalesLoading(true);

        try {
            const response = await api.get(`/api/orders/seller/my-orders/sales?period=${salesPeriod}`);
            setSalesData(response.data);
        } catch(error) {
            console.error("Error fetching sale data: ", error);
            setSalesData([]);
        } finally {
            setSalesLoading(false);
        }
    }

    useEffect(() => {
        fetchSalesData();
    }, [salesPeriod]);

    const handleGenerateRecoveryCode = async () => {
        setRecoveryLoading(true);
        setRecoveryMessage("");
        setCopied(false);

        try {
            const response = await api.post("/api/auth/generate-recovery-code");
            setRecoveryCode(response.data.recoveryCode);
            setRecoveryMessage("Recovery code generated successfully. Save it safely.");

        } catch (error) {
            setRecoveryMessage(
                error.response?.data?.message || "Unable to generate recovery code."
            );
        } finally {
            setRecoveryLoading(false);
        }
    };

    const handleCopyRecoveryCode = async () => {
        try {
            await navigator.clipboard.writeText(recoveryCode);
            setCopied(true);
        } catch (error) {
            setRecoveryMessage("Unable to copy recovery code.");
        }
    };

    return (
        <>
            {/* TOPBAR */}
            <header className="seller-dashboard-header">

                <div>
                    <h2>Welcome to SmartShop! 👋</h2>
                    <p>Here's an overview of your store performance.</p>
                </div>

                <div className="seller-top-actions">
                    <Link to="/seller/add-product" className="add-product-btn">
                        + Add New Product
                    </Link>

                    <div className="dashboard-profile-desktop">
                        <SellerProfile />
                    </div>
                </div>

            </header>

            {/* DASHBOARD CONTENT */}
            <div className="dashboard-content">

                {/* RECOVERY CODE CARD */}
                <div className="recovery-code-card">

                    <div className="recovery-code-heading">
                        <div className="recovery-icon">🔐</div>

                        <div>
                            <h3>Your Password Recovery Code</h3>
                            <p>Save this code safely. You'll need it to reset your password if forgotten. </p>
                        </div>
                    </div>

                    {recoveryCode ? (
                        <div className="recovery-code-content">

                            <div className="recovery-code-value">
                                {recoveryCode}
                            </div>

                            <div className="recovery-code-actions">
                                <button
                                    type="button"
                                    className="recovery-copy-btn"
                                    onClick={handleCopyRecoveryCode}
                                >
                                    {copied ? "✓ Copied" : "Copy Code"}
                                </button>

                                <button
                                    type="button"
                                    className="recovery-regenerate-btn"
                                    onClick={handleGenerateRecoveryCode}
                                    disabled={recoveryLoading}
                                >
                                    {recoveryLoading ? "Generating..." : "Generate New Code"}
                                </button>
                            </div>

                        </div>
                    ) : (
                        <button
                            type="button"
                            className="recovery-generate-btn"
                            onClick={handleGenerateRecoveryCode}
                            disabled={recoveryLoading}
                        >
                            {recoveryLoading ? "Generating..." : "Generate Recovery Code"}
                        </button>
                    )}

                    {recoveryMessage && (
                        <p className="recovery-code-message">{recoveryMessage}</p>
                    )}

                </div>

                {/* STAT CARDS */}
                <div className="stats-grid">

                    {stats.map((item, index) => (

                        <div className="stat-card" key={index}>

                            <div className="stat-card-top">

                                <div>
                                    <p>{item.title}</p>
                                    <h2>{item.value}</h2>
                                </div>

                                <div className="stat-icon">
                                    {item.icon}
                                </div>

                            </div>

                            <div className="stat-change">
                                <span>{item.change}</span>
                                <p>from last month</p>
                            </div>

                        </div>

                    ))}

                </div>


                {/* SALES CHART */}
                <div className="dashboard-chart">

                    <div className="section-header">

                        <div>
                            <h3>Sales Overview</h3>
                            <p>Your store sales performance</p>
                        </div>

                        <select
                            value={salesPeriod}
                            onChange={(e) => setSalesPeriod(e.target.value)}
                        >
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="year">This Year</option>
                        </select>

                    </div>

                    <div className="chart-container">

                        {salesLoading ? (

                            <p>Loading sales data...</p>

                        ) : salesData.length > 0 ? (

                            salesData.map((item, index) => {

                                const maxRevenue = Math.max(
                                    ...salesData.map((sale) => Number(sale.revenue)),
                                    1
                                );

                                const barHeight = (Number(item.revenue) / maxRevenue) * 100;

                                return (
                                    <div className="chart-column" key={index}>

                                        <div
                                            className="chart-bar"
                                            style={{
                                                height: `${item.revenue > 0 ? Math.max(barHeight, 5) : 0}%`
                                            }}
                                            title={`₹${Number(item.revenue).toLocaleString("en-IN")}`}
                                        > </div>

                                        <span>{item.label}</span>

                                    </div>
                                );
                            })

                        ) : (
                            <p>No sales data available.</p>
                        )}

                    </div>

                </div>


                {/* RECENT ORDERS */}
                <div className="recent-orders">

                    <div className="section-header">

                        <div>
                            <h3>Recent Orders</h3>
                            <p>Latest orders from your customers</p>
                        </div>

                        <Link to="/seller/orders" className="view-all-btn">
                            View All →
                        </Link>

                    </div>

                    <div className="orders-table-wrapper">

                        <table className="orders-table">

                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>

                                {ordersLoading ? (

                                    <tr>
                                        <td colSpan="5" className="no-orders">
                                            Loading orders...
                                        </td>
                                    </tr>

                                ) : orders.length > 0 ? (

                                    orders.map((order) => (

                                        <tr key={order.orderId}>
                                            <td data-label="Order ID">#{order.orderNumber}</td>
                                            <td data-label="Customer">{order.customerName}</td>
                                            <td data-label="Date">
                                                {order.orderDate
                                                    ? new Date(order.orderDate).toLocaleDateString("en-IN", {
                                                        day: "2-digit",
                                                        month: "short",
                                                        year: "numeric"
                                                    })
                                                    : "N/A"}
                                            </td>
                                            <td data-label="Amount">
                                                ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                                            </td>
                                            <td data-label="Status">
                                                <span className={`order-status ${order.orderStatus.toLowerCase()}`}>
                                                    {order.orderStatus}
                                                </span>
                                            </td>
                                        </tr>

                                    ))

                                ) : (

                                    <tr>
                                        <td colSpan="5" className="no-orders">
                                            No orders found.
                                        </td>
                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                </div>

            </div>

        </>
    );
};

export default Dashboard;