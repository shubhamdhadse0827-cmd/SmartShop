import React, { useContext, useState, useEffect } from "react";
import "./Navbar.css";
import logo from "../../../assets/logo.png";
import cart_icon from "../../../assets/cart_icon.png";
import LoginSignup from "../../../Pages/LoginSignup";
import { Link, useNavigate } from "react-router-dom";
import { FaSearch } from "react-icons/fa";
import { ShopContext } from "../../../Context/ShopContext";
import api from "../../../API/api";
import defaultProfile from "../../../assets/default.png";

const Navbar = ({ search, setSearch }) => {

    const navigate = useNavigate();

    const [menu, setMenu] = useState("home");
    const [showLogin, setShowLogin] = useState(false);
    const { getTotalCartItems } = useContext(ShopContext);

    const [menuOpen, setMenuOpen] = useState(false);
    const [profileImage, setProfileImage] = useState("");
    const [openProfile, setOpenProfile] = useState(false);

    const [showLogoutModal, setShowLogoutModal] = useState(false);

    const [isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem("access_token")
    );

    // FETCH PROFILE IMAGE

    useEffect(() => {

        const fetchProfileImage = async () => {

            if (!localStorage.getItem("access_token")) {
                setProfileImage("");
                return;
            }

            try {
                const response = await api.get("/api/auth/profile");
                setProfileImage(response.data.imageUrl || "");

            } catch (error) {
                console.error("Navbar Profile Image Error:", error);
                setProfileImage("");
            }
        };

        const updateAuthStatus = () => {

            const loggedIn = !!localStorage.getItem("access_token");

            setIsLoggedIn(loggedIn);

            if (loggedIn) {
                fetchProfileImage();
            } else {
                setProfileImage("");
                setOpenProfile(false);
            }
        };

        updateAuthStatus();

        window.addEventListener("authChange", updateAuthStatus);
        window.addEventListener("profileUpdated", fetchProfileImage);

        return () => {
            window.removeEventListener("authChange", updateAuthStatus);
            window.removeEventListener("profileUpdated", fetchProfileImage);
        };

    }, []);

    // LOGOUT CONFIRMATION

    const handleLogout = () => {

        localStorage.removeItem("access_token");

        setIsLoggedIn(false);
        setProfileImage("");
        setOpenProfile(false);
        setShowLogoutModal(false);

        window.dispatchEvent(new Event("authChange"));

        navigate("/");
    };

    return (
        <>
            <div className={`navbar ${isLoggedIn ? "logged-in" : ""}`}>

                <div className="nav-logo">
                    <img src={logo} alt="SmartShop Logo" height="50px" />
                    <p>SmartShop</p>
                </div>

                <div
                    className="hamburger"
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    ☰
                </div>

                <div className="nav-searchbar">

                    <input
                        type="text"
                        placeholder="Search Products...."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <button onClick={() => console.log(search)}>
                        <FaSearch />
                    </button>

                </div>

                <ul className={`nav-menu ${menuOpen ? "active" : ""}`}>

                    <div className="nav-sidebar-header">
                        <h3>Categories</h3>
                        <span onClick={() => setMenuOpen(false)}>✖</span>
                    </div>

                    <li onClick={() => { setMenu("home"); setMenuOpen(false); }}>
                        <Link style={{ textDecoration: "none", color: "#626262" }} to="/">
                            Home
                        </Link>
                        {menu === "home" ? <hr /> : null}
                    </li>

                    <li onClick={() => { setMenu("mens"); setMenuOpen(false); }}>
                        <Link style={{ textDecoration: "none", color: "#626262" }} to="/mens">
                            Men
                        </Link>
                        {menu === "mens" ? <hr /> : null}
                    </li>

                    <li onClick={() => { setMenu("womens"); setMenuOpen(false); }}>
                        <Link style={{ textDecoration: "none", color: "#626262" }} to="/womens">
                            Women
                        </Link>
                        {menu === "womens" ? <hr /> : null}
                    </li>

                    <li onClick={() => { setMenu("kids"); setMenuOpen(false); }}>
                        <Link style={{ textDecoration: "none", color: "#626262" }} to="/kids">
                            Kids
                        </Link>
                        {menu === "kids" ? <hr /> : null}
                    </li>

                    <li onClick={() => { setMenu("footwear"); setMenuOpen(false); }}>
                        <Link style={{ textDecoration: "none", color: "#626262" }} to="/footwear">
                            Footwear
                        </Link>
                        {menu === "footwear" ? <hr /> : null}
                    </li>

                    <li onClick={() => { setMenu("accessories"); setMenuOpen(false); }}>
                        <Link style={{ textDecoration: "none", color: "#626262" }} to="/accessories">
                            Accessories
                        </Link>
                        {menu === "accessories" ? <hr /> : null}
                    </li>

                </ul>

                <div className="nav-login-cart">

                    {!isLoggedIn && (
                        <button onClick={() => setShowLogin(true)}>
                            Login
                        </button>
                    )}

                    {isLoggedIn && (
                        <div className="cart-icon">

                            <Link to="/cart">
                                <img src={cart_icon} alt="cart" height="40px" />
                            </Link>

                            <div className="nav-cart-count">
                                {getTotalCartItems()}
                            </div>

                        </div>
                    )}

                    {/* PROFILE ICON */}

                    {isLoggedIn && (
                        <div
                            className="profile-icon"
                            onClick={() => setOpenProfile(true)}
                        >

                            <img
                                src={profileImage || defaultProfile}
                                alt="Profile"
                                className="navbar-profile-image"
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = defaultProfile;
                                }}
                            />

                        </div>
                    )}

                </div>

                {/* PROFILE SIDEBAR */}

                {openProfile && (

                    <div className="profile-sidebar">

                        <div className="sidebar-header">
                            <h3>My Account</h3>

                            <span onClick={() => setOpenProfile(false)}>
                                ✖
                            </span>
                        </div>

                        <div className="sidebar-menu">

                            <p>
                                <Link
                                    to="/my-profile"
                                    onClick={() => setOpenProfile(false)}
                                >
                                    My Profile
                                </Link>
                            </p>

                            <p>
                                <Link
                                    to="/orders"
                                    onClick={() => setOpenProfile(false)}
                                >
                                    My Orders
                                </Link>
                            </p>

                            <p>
                                <Link
                                    to="/track-orders"
                                    onClick={() => setOpenProfile(false)}
                                >
                                    Track Orders
                                </Link>
                            </p>

                            {/* WISHLIST */}

                            <p>
                                <Link
                                    to="/wishlist"
                                    onClick={() => setOpenProfile(false)}
                                >
                                    Wishlist
                                </Link>
                            </p>

                            {/* COUPONS */}

                            <p>
                                <Link
                                    to="/coupons"
                                    onClick={() => setOpenProfile(false)}
                                >
                                    Coupons
                                </Link>
                            </p>

                            {/* LOGOUT */}

                            <p
                                className="logout-menu-item"
                                onClick={() => setShowLogoutModal(true)}
                            >
                                Logout
                            </p>

                        </div>

                    </div>
                )}

            </div>

            {/* LOGIN MODAL */}

            {showLogin && (
                <LoginSignup close={() => setShowLogin(false)} />
            )}

            {/* LOGOUT CONFIRMATION MODAL */}

            {showLogoutModal && (

                <div
                    className="logout-modal-overlay"
                    onClick={() => setShowLogoutModal(false)}
                >

                    <div
                        className="logout-confirm-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="logout-modal-icon">
                            !
                        </div>

                        <h2>Confirm Logout</h2>

                        <p>
                            Are you sure you want to logout from your account?
                        </p>

                        <div className="logout-modal-buttons">

                            <button
                                className="logout-cancel-btn"
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="logout-confirm-btn"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>

                        </div>

                    </div>

                </div>
            )}

        </>
    );
};

export default Navbar;