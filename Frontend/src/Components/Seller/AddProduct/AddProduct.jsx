import React, { useState, useEffect, useRef } from "react";
import "./AddProduct.css";
import SellerProfile from "../SellerProfile/SellerProfile";

const AddProduct = () => {

    const [product, setProduct] = useState({
        productName: "",
        description: "",
        price: "",
        category: "",
        stockQuantity: "",
        image1: null,
        image2: null,
        image3: null
    });

    const [previews, setPreviews] = useState({
        image1: "",
        image2: "",
        image3: ""
    });

    const [error, setError] = useState("");

    const [submitting, setSubmitting] = useState(false);

    const [message, setMessage] = useState({
        type: "",
        text: ""    
    });

    const submitLock = useRef(false);


    // INPUT CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProduct((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // IMAGE SELECTION
    const handleImageChange = (e) => {
        const { name, files } = e.target;

        if (files && files[0]) {

            const selectedFile = files[0];

            setProduct((prev) => ({
                ...prev,
                [name]: selectedFile
            }));

            setPreviews((prev) => {
                if (prev[name]) {
                    URL.revokeObjectURL(prev[name]);
                }

                return {
                    ...prev,
                    [name]: URL.createObjectURL(selectedFile)
                };
            });
        }
    };

    // RESET FORM
    const handleReset = () => {

        Object.values(previews).forEach((url) => {
            if (url) URL.revokeObjectURL(url);
        });

        setProduct({
            productName: "",
            description: "",
            price: "",
            category: "",
            stockQuantity: "",
            image1: null,
            image2: null,
            image3: null
        });

        setPreviews({
            image1: "",
            image2: "",
            image3: ""
        });

        setError("");
        setMessage({ type: "", text: "" });
    };

    // CLEANUP PREVIEW URLS
    useEffect(() => {
        return () => {
            Object.values(previews).forEach((url) => {
                if (url) URL.revokeObjectURL(url);
            });
        };
    }, [previews]);

    // SUBMIT FORM
// SUBMIT FORM
const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitLock.current) return;

    setMessage({ type: "", text: "" });

    const words = product.description.trim()
        ? product.description.trim().split(/\s+/).filter(Boolean)
        : [];

    // VALIDATION

    if (!product.productName.trim()) {
        setMessage({ type: "error", text: "Please enter product name." });
        return;
    }

    if (!product.price || Number(product.price) <= 0) {
        setMessage({ type: "error", text: "Please enter a valid product price." });
        return;
    }

    if (!product.category.trim()) {
        setMessage({ type: "error", text: "Please enter product category." });
        return;
    }

    if (
        product.stockQuantity === "" ||
        Number(product.stockQuantity) < 0
    ) {
        setMessage({ type: "error", text: "Please enter valid stock quantity." });
        return;
    }

    if (words.length > 50) {
        setMessage({
            type: "error",
            text: "Description must not exceed 50 words."
        });
        return;
    }

    if (!product.image1) {
        setMessage({
            type: "error",
            text: "Please select at least one product image."
        });
        return;
    }

    const token = localStorage.getItem("access_token");

    if (!token) {
        setMessage({
            type: "error",
            text: "Session expired. Please login again."
        });
        return;
    }

    submitLock.current = true;
    setSubmitting(true);

    try {
        const formData = new FormData();

        const productData = {
            productName: product.productName.trim(),
            description: product.description.trim(),
            price: Number(product.price),
            category: product.category.trim(),
            stockQuantity: Number(product.stockQuantity)
        };

        formData.append("product", JSON.stringify(productData));
        formData.append("image1", product.image1);

        if (product.image2) {
            formData.append("image2", product.image2);
        }

        if (product.image3) {
            formData.append("image3", product.image3);
        }

        const response = await fetch(
            "http://localhost:8080/api/products/with-images",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            }
        );

        const responseText = await response.text();

        let result = {};

        try {
            result = responseText ? JSON.parse(responseText) : {};
        } catch {
            throw new Error("Invalid response received from server.");
        }

        if (!response.ok) {
            throw new Error(
                result.message || "Product could not be added."
            );
        }

        console.log("Product Added:", result);

        handleReset();

        setMessage({
            type: "success",
            text: "Product added successfully!"
        });

    } catch (error) {

        console.error("Product Upload Error:", error);

        setMessage({
            type: "error",
            text: error.message || "Something went wrong. Please try again."
        });

    } finally {
        submitLock.current = false;
        setSubmitting(false);
    }
};

    const wordCount = product.description.trim()
        ? product.description.trim().split(/\s+/).filter(Boolean).length
        : 0;

    return (

        <div className="add-product-page">

            {/* TOPBAR */}
            <header className="seller-topbar">

                <div>
                    <h2>Add New Product</h2>
                    <p>Add your product details to SmartShop.</p>
                </div>

                <SellerProfile />

            </header>


            {/* FORM CONTENT */}
            <div className="add-product-content">

                <form onSubmit={handleSubmit}>

                    {/* PRODUCT INFORMATION */}
                    <div className="form-card">

                        <div className="form-card-heading">
                            <h3>Product Information</h3>
                            <p>Enter basic information about your product.</p>
                        </div>


                        {/* FIRST AND SECOND ROW */}
                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Product Name <span>*</span>
                                </label>

                                <input
                                    type="text"
                                    name="productName"
                                    value={product.productName}
                                    onChange={handleChange}
                                    placeholder="Enter product name"
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Price (₹) <span>*</span>
                                </label>

                                <input
                                    type="number"
                                    name="price"
                                    value={product.price}
                                    onChange={handleChange}
                                    placeholder="Enter price"
                                    min="0.01"
                                    step="0.01"
                                />

                            </div>


                            <div className="form-group">

                                <label>
                                    Category <span>*</span>
                                </label>

                                <select
                                    name="category"
                                    value={product.category}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Category</option>
                                    <option value="Men">Men</option>
                                    <option value="Women">Women</option>
                                    <option value="Kids">Kids</option>
                                    <option value="Footwear">Footwear</option>
                                    <option value="Accessories">Accessories</option>
                                </select>

                            </div>


                            <div className="form-group">

                                <label>
                                    Stock Quantity <span>*</span>
                                </label>

                                <input
                                    type="number"
                                    name="stockQuantity"
                                    value={product.stockQuantity}
                                    onChange={handleChange}
                                    placeholder="Enter quantity"
                                    min="0"
                                />

                            </div>

                        </div>


                        {/* DESCRIPTION */}
                        <div className="form-group description-group">

                            <label>Description</label>

                            <textarea
                                name="description"
                                value={product.description}
                                onChange={handleChange}
                                placeholder="Write product description..."
                                rows="3"
                            />

                            <small>{wordCount}/50 words</small>

                        </div>

                    </div>


                    {/* PRODUCT IMAGES */}
                    <div className="form-card">

                        <div className="form-card-heading">

                            <h3>Product Images</h3>

                            <p>
                                Select up to three product images from your device.
                            </p>

                        </div>


                        <div className="image-grid">

                            {["image1", "image2", "image3"].map((field, index) => (

                                <div className="image-field" key={field}>

                                    <label>
                                        Image {index + 1}
                                        {index === 0 && <span> *</span>}
                                    </label>


                                    <label className="image-upload-btn">

                                        <span>
                                            {product[field]
                                                ? "Change Image"
                                                : "+ Choose Image"}
                                        </span>

                                        <input
                                            type="file"
                                            name={field}
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            hidden
                                        />

                                    </label>


                                    {previews[field] && (

                                        <div className="image-preview">

                                            <img
                                                src={previews[field]}
                                                alt={`Product ${index + 1}`}
                                            />

                                        </div>

                                    )}


                                    {product[field] && (

                                        <p className="selected-image-name">
                                            {product[field].name}
                                        </p>

                                    )}

                                </div>

                            ))}

                        </div>

                    </div>


                    {/* SUCCESS / ERROR MESSAGE */}
                    {message.text && (
                        <div className={`form-message ${message.type}`}>
                            {message.type === "success" ? "✓ " : "⚠ "}
                            {message.text}
                        </div>
                    )}


                    {/* ACTION BUTTONS */}
                    <div className="form-actions">

                        <button type="button" className="reset-btn" onClick={handleReset}>
                            Reset Form
                        </button>

                        <button type="submit" className="submit-btn" disabled={submitting}>
                            {submitting ? "Adding Product..." : "+ Add Product"}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );
};

export default AddProduct;  