import React, { useState, useEffect } from "react";
import api from "../../../API/api";
import "./Inventory.css";
import SellerProfile from "../SellerProfile/SellerProfile";

const Inventory = () => {

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect (() => {
        const fetchProducts = async () => {
    
            try {
                const response = await api.get("/api/products/my-products");
                setProducts(response.data);
            } catch(error) {
                console.error("Inventory Fetch Error: ", error);
                setError("Unable to load inventory products.");
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, [])

    const totalProducts = products.length;

    const totalStock = products.reduce(
                                (total, product) => total + (product.stockQuantity || 0), 0);

    const inStock = products.filter(
                        product => product.stockQuantity > 10).length;

    const lowStock = products.filter(
                        product => product.stockQuantity > 0 && product.stockQuantity <= 10).length;

    const outOfStock = products.filter(
                            product => product.stockQuantity === 0).length;

    const categories = [...new Set(
                            products.map(product => product.category).filter(Boolean))];

    const categoryStock = categories.map(category => ({
                            name: category,
                            quantity: products
                                .filter(product => product.category === category)
                                .reduce(
                                    (total, product) => total + (product.stockQuantity || 0),
                                    0
                                )
    }));

    return (
        <div className="inventory-page">

            {/* PAGE HEADER */}
            <div className="inventory-header">
                                        
                <div>
                    <h1>Inventory Management</h1>
                    <p>Monitor your product stock and inventory levels.</p>
                </div>

                <div className="inventory-date">
                    <span>Inventory Overview</span>
                </div>

                <div className="inventory-profile">
                    <SellerProfile />
                </div>
        
            </div>

            {loading ? (
                
                <div className="inventory-message">
                    Loading inventory...
                </div>
                
            ) : error ? (
                                            
                    <div className="inventory-error">
                        {error}
                    </div>
                ) : (
                        <>
                                            
                {/* SUMMARY CARDS */}
                <div className="inventory-stats">

                    <div className="inventory-card total-stock">
                        <div className="inventory-card-icon">📦</div>
                        <div>
                            <p>Total Stock Units</p>
                            <h2>{totalStock}</h2>
                            <span>Across all products</span>
                        </div>
                    </div>

                    <div className="inventory-card in-stock">
                        <div className="inventory-card-icon">✓</div>
                            <div>
                                <p>In Stock</p>
                                <h2>{inStock}</h2>
                                <span>Products available</span>
                            </div>
                        </div>

                        <div className="inventory-card low-stock">
                            <div className="inventory-card-icon">⚠</div>
                            <div>
                                <p>Low Stock</p>
                                <h2>{lowStock}</h2>
                                <span>Need restocking</span>
                            </div>
                        </div>

                        <div className="inventory-card out-stock">
                            <div className="inventory-card-icon">✕</div>
                            <div>
                                <p>Out of Stock</p>
                                <h2>{outOfStock}</h2>
                                <span>Products unavailable</span>
                            </div>
                        </div>

                    </div>

                    {/* STOCK ALERTS */}
                    <div className="inventory-section">

                        <div className="inventory-section-header">
                            <div>
                                <h2>Stock Alerts</h2>
                                <p>Products that need your attention</p>
                            </div>

                            <span className="alert-count">
                                {lowStock + outOfStock} Alerts
                            </span>
                        </div>

                        <div className="stock-alert-list">

                            {products
                                .filter(product => product.stockQuantity <= 10)
                                .map(product => (

                                    <div className="stock-alert-item" key={product.productId}>

                                        <div className="alert-product-info">
                                            <div className="alert-icon">
                                                {product.stockQuantity === 0 ? "✕" : "⚠"}
                                            </div>

                                            <div>
                                                <h4>{product.productName}</h4>
                                                <p>{product.category}</p>
                                            </div>
                                        </div>

                                        <div className="alert-stock-info">
                                            <strong>{product.stockQuantity} Units</strong>

                                            <span className={
                                                product.stockQuantity === 0
                                                ? "out-stock-text"
                                                : "low-stock-text"
                                            }>
                                                {product.stockQuantity === 0
                                                ? "Out of Stock"
                                                : "Low Stock"}
                                            </span>
                                        </div>

                                    </div>

                                ))}

                                {products.length === 0 ? (
                                    <p className="no-stock-alert">
                                        No products available for stock alerts.
                                    </p>
                                ) : lowStock + outOfStock === 0 ? (
                                    <p className="no-stock-alert">
                                        All products have sufficient stock.
                                    </p>
                                ) : null}
                                        
                            </div>
                        </div>


                        {/* CATEGORY STOCK */}
                        <div className="inventory-section">

                            <div className="inventory-section-header">
                                <div>
                                    <h2>Category-wise Stock</h2>
                                    <p>Stock quantity across product categories</p>
                                </div>
                            </div>

                            <div className="category-stock-list">

                            {categoryStock.length > 0 ? (
                                categoryStock.map((category, index) => {

                                const percentage = totalStock > 0? (category.quantity / totalStock) * 100
                                                        : 0;

                            return (
                                <div className="category-stock-item" key={index}>

                                    <div className="category-stock-info">
                                        <span>{category.name}</span>
                                        <strong>{category.quantity} Units</strong>
                                    </div>

                                    <div className="stock-progress">
                                        <div
                                            className="stock-progress-fill"
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>

                                </div>
                                        );
                                    })
                                ) : (
                                <p className="no-stock-alert">
                                    No category data available.
                                </p>
                                )}

                            </div>
                        </div>


                        {/* INVENTORY TABLE */}
                        <div className="inventory-section">

                            <div className="inventory-section-header">
                                <div>
                                    <h2>Stock Overview</h2>
                                    <p>Complete stock information of your products</p>
                                </div>

                                <span className="total-product-count">
                                    {totalProducts} Products
                                </span>
                            </div>

                            <div className="inventory-table-wrapper">

                                <table className="inventory-table">

                                    <thead>
                                        <tr>
                                            <th>PRODUCT NAME</th>
                                            <th>CATEGORY</th>
                                            <th>AVAILABLE STOCK</th>
                                            <th>STOCK STATUS</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                    {products.length > 0 ? (
                                        products.map(product => (

                                        <tr key={product.productId}>

                                            <td>
                                                <strong>{product.productName}</strong>
                                            </td>

                                            <td>{product.category}</td>

                                            <td>
                                                <strong>{product.stockQuantity} Units</strong>
                                            </td>

                                            <td>
                                                <span className={`inventory-status ${
                                                    product.stockQuantity === 0
                                                        ? "status-out"
                                                        : product.stockQuantity <= 10
                                                            ? "status-low"
                                                            : "status-in"
                                                }`}>
                                                    {product.stockQuantity === 0
                                                        ? "Out of Stock"
                                                        : product.stockQuantity <= 10
                                                            ? "Low Stock"
                                                            : "In Stock"}
                                                </span>
                                            </td>
                                        </tr>

                                            ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="4" className="empty-inventory">
                                                            No products found in your inventory.
                                                    </td>
                                                </tr>
                                            )}

                                    </tbody>

                                </table>

                            </div>
                        </div>

                        </>
                    )}
                </div>
        );
};
export default Inventory;