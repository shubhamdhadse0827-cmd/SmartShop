import React, { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import "./SellerLayout.css";

const SellerLayout = () => {
    const navigate = useNavigate();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const handleLogout = () => {
        // Remove JWT token
        localStorage.removeItem("access_token");
        window.dispatchEvent(new Event("authChange"));
        navigate("/");
    };

    return (
        <div className="seller-dashboard">

            {/* SIDEBAR */}
            <aside className="seller-sidebar">

                    <div className="seller-logo">
                        <h2>Smart<span>Shop</span></h2>
                        <p>SELLER PANEL</p>
                    </div>

                    <div className="sidebar-links">
                        <Link to="/seller/dashboard" className="sidebar-link">
                            Dashboard
                        </Link>

                        <Link to="/seller/my-products" className="sidebar-link">
                            My Products
                        </Link>

                        <Link to="/seller/add-product" className="sidebar-link">
                            Add Product
                        </Link>

                        <Link to="/seller/orders" className="sidebar-link">
                            Orders
                        </Link>

                        <Link to="/seller/coupons" className="sidebar-link">
                            Coupons
                        </Link>

                        <Link to="/seller/inventory" className="sidebar-link">
                            Inventory
                        </Link>

                        <Link to="/seller/store-settings" className="sidebar-link">
                            Store Settings
                        </Link>

                        <button type="button" className="sidebar-link logout-btn"
                            onClick={() => setShowLogoutModal(true)}
                        >
                            Logout
                        </button>
                    </div>

                </aside>

                {/* PAGE CONTENT */}
                <main className="seller-main">
                    <Outlet />
                </main>

                {/* LOGOUT CONFIRMATION MODAL */}
                {showLogoutModal && (
                <div className="logout-overlay">

                    <div className="logout-modal">
                        <div className="logout-icon">
                            !
                        </div>

                        <h2>Confirm Logout</h2>
                        <p> Are you sure you want to logout from your seller account? </p>
                            
                        <div className="logout-modal-buttons">

                            <button className="cancel-logout" onClick={() => setShowLogoutModal(false)}>
                                Cancel
                            </button>

                            <button type="button" className="confirm-logout" onClick={handleLogout}>
                                Logout
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </div>
    );
};
export default SellerLayout;