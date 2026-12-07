import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../../API/api";
import SellerProfile from "../SellerProfile/SellerProfile";
import "./MyProducts.css";

const MyProducts = () => {

    // === STATE MANAGEMENT ===
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // === Search and Filters ===
    const [search, setSearch] = useState("");
    const [searchInput, setSearchInput] = useState("");
    const [category, setCategory] = useState("All Categories");
    const [status, setStatus] = useState("All Status");
    const [sortBy, setSortBy] = useState("Newest");

    // === Delete Product ===
    const [deleteProduct, setDeleteProduct] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // === PRODUCT OFFER ===
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showOfferModal, setShowOfferModal] = useState(false);
    const [savingOffer, setSavingOffer] = useState(false);
    const [offerMessage, setOfferMessage] = useState("");

    const [offerForm, setOfferForm] = useState({
        discountPercentage: "",
        description: "",
        startDate: "",
        expiryDate: ""
    });

    // === Pagination ===
    const [currentPage, setCurrentPage] = useState(1);
    const navigate = useNavigate();
    const productsPerPage = 10;

    // === FETCH SELLER PRODUCTS ===
    useEffect(() => {
        const fetchProducts = async () => {

            try {
                const response = await api.get("/api/products/my-products");
                setProducts(response.data);
            } catch (err) {
                console.error("Fetch Products Error:", err);

                if (err.response?.status === 401) {
                    setError("Session expired. Please login again.");
                } else if (err.response?.status === 403) {
                    setError("You are not authorized to view these products.");
                } else {
                    setError("Unable to load products. Please try again.");
                }
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    // === SEARCH AND FILTER ===
    const filteredProducts = products.filter((product) => {

        const matchesSearch = product.productName?.toLowerCase().includes(search.toLowerCase());

        const matchesCategory = category === "All Categories" || product.category === category;

        const matchesStatus = status === "All Status" || product.status === status;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    // === SORTING ===
    const sortedProducts = [...filteredProducts];

    if (sortBy === "Price Low to High") {
        sortedProducts.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === "Price High to Low") {
        sortedProducts.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === "Newest") {
        sortedProducts.sort((a, b) => b.productId - a.productId);
    }

    // === PAGINATION ===
    const totalPages = Math.ceil(sortedProducts.length / productsPerPage);
    const startIndex = (currentPage - 1) * productsPerPage;
    const currentProducts = sortedProducts.slice(startIndex, startIndex + productsPerPage);

    // === DELETE PRODUCT ===

    // Open Delete Confirmation
    const handleDelete = (productId, productName) => {

        setDeleteProduct({id: productId, name: productName});
    };

    // Confirm Delete
    const confirmDelete = async () => {

        if (!deleteProduct) {
            return;
        }
        setDeleting(true);

        try {
            await api.delete(`/api/products/${deleteProduct.id}`);

            const updatedProducts = products.filter((product) => product.productId !== deleteProduct.id);
            setProducts(updatedProducts);

            // Close Modal
            setDeleteProduct(null);

            // Reset page if current page becomes empty
            const updatedTotalPages = Math.ceil(updatedProducts.length / productsPerPage);

            if (currentPage > updatedTotalPages && updatedTotalPages > 0) {
                setCurrentPage(updatedTotalPages);
            } else if (updatedTotalPages === 0) {
                setCurrentPage(1);
            }
        } catch (err) {
            console.error("Delete Product Error:", err);
            alert(err.response?.data?.message || "Product could not be deleted. Please try again.");
        } finally {
            setDeleting(false);
        }
    };

    // === OPEN OFFER MODAL ===
    const handleCreateOffer = (product) => {
        setSelectedProduct(product);

        setOfferForm({
            discountPercentage: "",
            description: "",
            startDate: "",
            expiryDate: ""
        });

        setOfferMessage("");
        setShowOfferModal(true);
    };

    // === HANDLE OFFER INPUTS ===
    const handleOfferChange = (e) => {
        const { name, value } = e.target;

        setOfferForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // === SAVE PRODUCT OFFER ===
    const handleSaveOffer = async (e) => {
        e.preventDefault();

        if (!selectedProduct) return;

        if (new Date(offerForm.expiryDate) <= new Date(offerForm.startDate)) {
            setOfferMessage("Expiry date must be after start date.");
            return;
        }

        setSavingOffer(true);
        setOfferMessage("");

        try {
            await api.post("/api/product-offers", {
                productId: selectedProduct.productId,
                discountPercentage: Number(offerForm.discountPercentage),
                description: offerForm.description,
                startDate: offerForm.startDate,
                expiryDate: offerForm.expiryDate
            });

            setOfferMessage("Product offer created successfully!");

            setTimeout(() => {
                setShowOfferModal(false);
            }, 1000);

        } catch (err) {
            console.error("Create Offer Error:", err);

            setOfferMessage(
                err.response?.data?.message || "Unable to create offer."
            );
        } finally {
            setSavingOffer(false);
        }
    };

    // === HANDLE SEARCH ===
    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput.trim());
        setCurrentPage(1);
    };

    const clearSearch = () => {
        setSearchInput("");
        setSearch("");
        setCurrentPage(1);
    };

    // === RETURN JSX ===
    return (

        <div className="my-products-page">

            {/* === TOPBAR === */}
            <header className="products-topbar">
                <div>
                    <h2>My Products</h2>
                    <p>Manage and track all your products.</p>
                </div>

                <SellerProfile />
            </header>

            {/* === MAIN CONTENT === */}
            <div className="my-products-content">

                {/* === SEARCH AND FILTERS === */}
                <div className="products-filter-card">
                    
                    {/* Search Form */}
                    <form className="product-search-box" onSubmit={handleSearch} >
                        
                        <input type="text" className="product-search-input" placeholder="Search products by name..."
                            value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                        />

                        {searchInput && (
                            <button type="button" className="clear-search-btn"
                                title="Clear Search"onClick={clearSearch}
                            >
                                ×
                            </button>
                        )}

                        <button type="submit" className="search-btn" title="Search Products" >
                            🔍
                        </button>

                    </form>

                    {/* Category Filter */}

                    <select value={category} onChange={(e) => {
                                                setCategory(e.target.value);
                                                setCurrentPage(1);
                                            }}
                    >
                        <option>All Categories</option>
                        <option>Men</option>
                        <option>Women</option>
                        <option>Kids</option>
                        <option>Footwear</option>
                        <option>Accessories</option>
                    </select>

                    {/* Status Filter */}

                    <select value={status} onChange={(e) => {
                                                setStatus(e.target.value);
                                                setCurrentPage(1);
                                            }}
                    >
                        <option>All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="OUT_OF_STOCK">Out of Stock</option>
                    </select>

                    {/* Sorting Filter */}

                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} >
                        <option>Newest</option>
                        <option>Price Low to High</option>
                        <option>Price High to Low</option>
                    </select>

                </div>

                {/* === PRODUCTS TABLE CARD === */}
                <div className="products-table-card">

                    {/* Table Heading */}

                    <div className="products-table-heading">
                        <div>
                            <h3>All Products</h3>
                            <p>Showing {sortedProducts.length} products </p>
                        </div>
                    </div>

                    {/* ===PRODUCTS TABLE === */}
                    <div className="products-table-wrapper">

                        <table className="my-products-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>NAME</th>
                                    <th>IMAGE</th>
                                    <th>CATEGORY</th>
                                    <th>PRICE</th>
                                    <th>STOCK</th>
                                    <th>STATUS</th>
                                    <th>ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody>

                                {/* Loading State */}
                                
                                {loading ? (
                                    <tr>
                                        <td colSpan="8" className="no-products">
                                            Loading your products...
                                        </td>
                                    </tr>
                                ) : error ? (

                                /* Error State */

                                    <tr>
                                        <td colSpan="8" className="no-products">
                                            {error}
                                        </td>
                                    </tr>

                                ) : currentProducts.length > 0 ? (

                                /* Products List */

                                    currentProducts.map((product) => (

                                        <tr key={product.productId}>

                                            {/* PRODUCT ID */}
                                            <td className="product-id">
                                                PDT{String(product.productId).padStart(4, "0")}
                                            </td>

                                            {/* PRODUCT NAME */}
                                            <td className="product-name">
                                                {product.productName}
                                            </td>

                                            {/* PRODUCT IMAGE */}
                                            <td className="product-image-cell">
                                                <img
                                                    src={
                                                        product.image1Url ||
                                                        "https://placehold.co/100x100?text=No+Image"
                                                    }
                                                    alt={product.productName}
                                                />
                                            </td>

                                            {/* CATEGORY */}
                                            <td>
                                                {product.category}
                                            </td>

                                            {/* PRICE */}
                                            <td className="product-price">
                                                ₹{Number(product.price).toLocaleString("en-IN")}
                                            </td>

                                            {/* STOCK */}
                                            <td>
                                                {product.stockQuantity}
                                            </td>

                                            {/* STATUS */}
                                            <td>
                                                <span
                                                    className={`product-status ${product.status?.toLowerCase() || ""}`}
                                                >
                                                    {product.status === "ACTIVE"
                                                        ? "Active"
                                                        : product.status === "INACTIVE"
                                                            ? "Inactive"
                                                            : "Out of Stock"}
                                                </span>
                                            </td>


                                            {/* ACTIONS */}
                                            <td>
                                                <div className="product-actions">

                                                    {/* CREATE OFFER BUTTON */}
                                                    <button
                                                        className="create-offer-btn"
                                                        title="Create Product Offer"
                                                        onClick={() => handleCreateOffer(product)}
                                                    >
                                                        %
                                                    </button>

                                                    {/* EDIT BUTTON */}
                                                    <button className="edit-product-btn" title="Edit Product"
                                                        onClick={() =>
                                                            navigate(`/seller/update-product/${product.productId}`)
                                                        }
                                                    >
                                                        <svg width="18" height="18" viewBox="0 0 24 24"
                                                            fill="none" stroke="currentColor"
                                                            strokeWidth="2" strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                        >
                                                            <path d="M12 20h9" />
                                                            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                                                        </svg>
                                                    </button>

                                                    {/* DELETE BUTTON */}
                                                    <button className="delete-product-btn" title="Delete Product"
                                                        onClick={() =>
                                                            handleDelete(
                                                                product.productId,
                                                                product.productName
                                                            )
                                                        }
                                                    >
                                                        <svg width="18" height="18" viewBox="0 0 24 24"
                                                            fill="none" stroke="currentColor" strokeWidth="2"
                                                            strokeLinecap="round" strokeLinejoin="round"
                                                        >
                                                            <path d="M3 6h18" />
                                                            <path d="M8 6V4h8v2" />
                                                            <path d="M19 6l-1 14H6L5 6" />
                                                            <path d="M10 11v5" />
                                                            <path d="M14 11v5" />
                                                        </svg>
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))
                                ) : (

                                    /* Empty State */
                                    <tr>
                                        <td colSpan="8" className="no-products">
                                            No products found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* === PAGINATION === */}
                    <div className="products-pagination">

                        <p>
                            Showing{" "} {sortedProducts.length === 0 ? 0 : startIndex + 1}
                            {" - "}

                            {Math.min(startIndex + productsPerPage,sortedProducts.length)}

                            {" "}of {sortedProducts.length} products
                        </p>

                        <div>
                            <button
                                disabled={currentPage === 1 || totalPages === 0}
                                onClick={() =>
                                    setCurrentPage((prev) => Math.max(1, prev - 1))
                                }
                            >
                                Previous
                            </button>

                            <span>
                                {currentPage} / {Math.max(totalPages, 1)}
                            </span>

                            <button
                                disabled={currentPage >= totalPages}
                                onClick={() =>
                                    setCurrentPage((prev) =>
                                        Math.min(totalPages, prev + 1)
                                    )
                                }
                            >
                                Next
                            </button>
                        </div>

                    </div>

                </div>

            </div>

            {/* === CREATE PRODUCT OFFER MODAL === */}
            {showOfferModal && selectedProduct && (

                <div className="offer-modal-overlay">

                    <div className="offer-modal">
                        <h2>Create Product Offer</h2>

                        <p className="offer-product-name">
                            Product: <strong>{selectedProduct.productName}</strong>
                        </p>

                        <form onSubmit={handleSaveOffer}>

                            {/* DISCOUNT */}
                            <div className="offer-form-group">
                                <label>Discount Percentage (%)</label>

                                <input type="number" name="discountPercentage"
                                    value={offerForm.discountPercentage}
                                    onChange={handleOfferChange} min="0.01"
                                    max="100" step="0.01"
                                    placeholder="Enter discount percentage" required
                                />
                            </div>

                            {/* DESCRIPTION */}
                            <div className="offer-form-group">
                                <label>Offer Description</label>

                                <textarea
                                    name="description" value={offerForm.description}
                                    onChange={handleOfferChange} maxLength="200"
                                    placeholder="Enter offer description"
                                />
                            </div>

                            {/* START DATE */}
                            <div className="offer-form-group">
                                <label>Start Date</label>

                                <input type="datetime-local" name="startDate"
                                    value={offerForm.startDate}
                                    onChange={handleOfferChange} required
                                />
                            </div>

                            {/* EXPIRY DATE */}
                            <div className="offer-form-group">
                                <label>Expiry Date</label>

                                <input type="datetime-local" name="expiryDate"
                                    value={offerForm.expiryDate} onChange={handleOfferChange} required
                                />
                            </div>

                            {/* MESSAGE */}
                            {offerMessage && (
                                <p className="offer-message">
                                    {offerMessage}
                                </p>
                            )}

                            {/* BUTTONS */}
                            <div className="offer-modal-actions">

                                <button type="button" className="cancel-offer-btn"
                                    onClick={() => setShowOfferModal(false)} disabled={savingOffer}
                                >
                                    Cancel
                                </button>

                                <button type="submit"
                                    className="save-offer-btn" disabled={savingOffer}
                                >
                                    {savingOffer ? "Saving..." : "Create Offer"}
                                </button>

                            </div>

                        </form>

                    </div>

                </div>
            )}

            {/* === DELETE CONFIRMATION MODAL === */}
            {deleteProduct && (

                <div className="delete-modal-overlay">

                    <div className="delete-modal">

                        {/* DELETE ICON */}
                        
                        <div className="delete-modal-icon">

                            <svg width="30" height="30" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" strokeWidth="2"
                                strokeLinecap="round" strokeLinejoin="round"
                            >
                                <path d="M3 6h18" />
                                <path d="M8 6V4h8v2" />
                                <path d="M19 6l-1 14H6L5 6" />
                                <path d="M10 11v5" />
                                <path d="M14 11v5" />
                            </svg>

                        </div>

                        <h2>Delete Product?</h2>
                        <p>
                            Are you sure you want to delete
                            <strong> "{deleteProduct.name}"</strong>?
                        </p>

                        <span className="delete-warning">
                            This action cannot be undone.
                        </span>

                        {/* MODAL BUTTONS */}

                        <div className="delete-modal-actions">
                            <button className="cancel-delete-btn"
                                onClick={() => setDeleteProduct(null)}
                                disabled={deleting}
                            >
                                Cancel
                            </button>

                            <button className="confirm-delete-btn"
                                onClick={confirmDelete}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting..." : "Yes, Delete"}
                            </button>
                        </div>

                    </div>

                </div>
            )}
        </div>
    );
};
export default MyProducts;
