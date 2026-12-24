import React, { useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import "./SellerLayout.css";
import SellerProfile from "../SellerProfile/SellerProfile";

const SellerLayout = () => {
    const navigate = useNavigate();

    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        window.dispatchEvent(new Event("authChange"));
        navigate("/");
    };

    const closeMobileMenu = () => {
        setMobileMenuOpen(false);
    };

    return (
        <div className="seller-dashboard">

            {/* ================= DESKTOP LAYOUT ================= */}
            <aside className="seller-desktop-sidebar">

                <div className="seller-desktop-logo">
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

                    <button
                        type="button"
                        className="sidebar-link logout-btn"
                        onClick={() => setShowLogoutModal(true)}
                    >
                        Logout
                    </button>

                </div>

            </aside>


            {/* ================= MOBILE LAYOUT ================= */}

            <header className="seller-topbar">

                <div className="seller-topbar-logo">
                    <h2>Smart<span>Shop</span></h2>
                    <p>SELLER PANEL</p>
                </div>

                <div className="seller-topbar-actions">

                    <SellerProfile />

                    <button
                        className={`seller-menu-toggle ${mobileMenuOpen ? "active" : ""}`}
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        aria-label="Toggle seller menu"
                    >
                        {mobileMenuOpen ? "✕" : "☰"}
                    </button>

                </div>

            </header>

            <div className="seller-layout-body">

            {/* MOBILE OVERLAY */}

            {mobileMenuOpen && (
                <div
                    className="seller-menu-overlay"
                    onClick={closeMobileMenu}
                />
            )}


            {/* MOBILE SIDEBAR */}
            <aside className={`seller-mobile-sidebar ${mobileMenuOpen ? "mobile-active" : ""}`}>

                <button
                    type="button"
                    className="seller-sidebar-close"
                    onClick={closeMobileMenu}
                    aria-label="Close menu"
                >
                    &times;
                </button>

                <div className="sidebar-links">

                    <Link to="/seller/dashboard" className="sidebar-link" onClick={closeMobileMenu}>
                        Dashboard
                    </Link>

                    <Link to="/seller/my-products" className="sidebar-link" onClick={closeMobileMenu}>
                        My Products
                    </Link>

                    <Link to="/seller/add-product" className="sidebar-link" onClick={closeMobileMenu}>
                        Add Product
                    </Link>

                    <Link to="/seller/orders" className="sidebar-link" onClick={closeMobileMenu}>
                        Orders
                    </Link>

                    <Link to="/seller/coupons" className="sidebar-link" onClick={closeMobileMenu}>
                        Coupons
                    </Link>

                    <Link to="/seller/inventory" className="sidebar-link" onClick={closeMobileMenu}>
                        Inventory
                    </Link>

                    <Link to="/seller/store-settings" className="sidebar-link" onClick={closeMobileMenu}>
                        Store Settings
                    </Link>

                    <button
                        type="button"
                        className="sidebar-link logout-btn"
                        onClick={() => {
                            closeMobileMenu();
                            setShowLogoutModal(true);
                        }}
                    >
                        Logout
                    </button>

                </div>

            </aside>


            {/* ================= COMMON PAGE CONTENT ================= */}

            <main className="seller-main">
                <Outlet />
            </main>

        </div>                
            {/* ================= LOGOUT MODAL ================= */}

            {showLogoutModal && (
                <div className="logout-overlay">

                    <div className="logout-modal">

                        <div className="logout-icon">!</div>

                        <h2>Confirm Logout</h2>

                        <p>
                            Are you sure you want to logout from your seller account?
                        </p>

                        <div className="logout-modal-buttons">

                            <button
                                className="cancel-logout"
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="confirm-logout"
                                onClick={handleLogout}
                            >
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