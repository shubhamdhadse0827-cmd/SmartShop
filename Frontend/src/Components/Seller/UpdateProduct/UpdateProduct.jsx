import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./UpdateProduct.css";
import SellerProfile from "../SellerProfile/SellerProfile";

const UpdateProduct = () => {

    const { productId } = useParams();
    const navigate = useNavigate();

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

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [submitting, setSubmitting] = useState(false);

    const [message, setMessage] = useState({
        type: "",
        text: ""
    });

    const submitLock = useRef(false);


    // FETCH EXISTING PRODUCT DETAILS

    useEffect(() => {

        const fetchProduct = async () => {

            const token = localStorage.getItem("access_token");

            if (!token) {
                setError("Session expired. Please login again.");
                setLoading(false);
                return;
            }

            try {

                const response = await fetch(
                    `http://localhost:8080/api/products/${productId}`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load product details."
                    );
                }

                // SET EXISTING PRODUCT DETAILS

                setProduct({
                    productName: data.productName || "",
                    description: data.description || "",
                    price: data.price ?? "",
                    category: data.category || "",
                    stockQuantity: data.stockQuantity ?? "",
                    image1: null,
                    image2: null,
                    image3: null
                });

                // SET EXISTING IMAGE URLS

                setPreviews({
                    image1: data.image1Url || "",
                    image2: data.image2Url || "",
                    image3: data.image3Url || ""
                });

            } catch (err) {

                console.error("Fetch Product Error:", err);

                setError(
                    err.message || "Something went wrong."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProduct();

    }, [productId]);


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

            // Revoke previous local preview URL only
            if (previews[name]?.startsWith("blob:")) {
                URL.revokeObjectURL(previews[name]);
            }

            setProduct((prev) => ({
                ...prev,
                [name]: selectedFile
            }));

            setPreviews((prev) => ({
                ...prev,
                [name]: URL.createObjectURL(selectedFile)
            }));

        }

    };

    // CLEANUP PREVIEW URLS

    useEffect(() => {

        return () => {

            Object.values(previews).forEach((url) => {

                if (url && url.startsWith("blob:")) {
                    URL.revokeObjectURL(url);
                }

            });

        };

    }, [previews]);


    // UPDATE PRODUCT

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (submitLock.current) return;

        setMessage({ type: "", text: "" });

        const words = product.description.trim()
            ? product.description.trim().split(/\s+/).filter(Boolean)
            : [];


        // VALIDATION

        if (!product.productName.trim()) {

            setMessage({
                type: "error",
                text: "Please enter product name."
            });

            return;
        }


        if (!product.price || Number(product.price) <= 0) {

            setMessage({
                type: "error",
                text: "Please enter a valid product price."
            });

            return;
        }


        if (!product.category.trim()) {

            setMessage({
                type: "error",
                text: "Please enter product category."
            });

            return;
        }


        if (
            product.stockQuantity === "" ||
            Number(product.stockQuantity) < 0
        ) {

            setMessage({
                type: "error",
                text: "Please enter valid stock quantity."
            });

            return;
        }


        if (words.length > 50) {

            setMessage({
                type: "error",
                text: "Description must not exceed 50 words."
            });

            return;
        }


        // EXISTING IMAGE OR NEW IMAGE REQUIRED

        if (!previews.image1) {

            setMessage({
                type: "error",
                text: "Product must have at least one image."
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


            formData.append(
                "product",
                JSON.stringify(productData)
            );


            // APPEND ONLY NEWLY SELECTED IMAGES

            if (product.image1) {
                formData.append("image1", product.image1);
            }

            if (product.image2) {
                formData.append("image2", product.image2);
            }

            if (product.image3) {
                formData.append("image3", product.image3);
            }


            const response = await fetch(
                `http://localhost:8080/api/products/${productId}/with-images`,
                {
                    method: "PUT",
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    body: formData
                }
            );


            const responseText = await response.text();

            let result = {};

            try {

                result = responseText
                    ? JSON.parse(responseText)
                    : {};

            } catch {

                throw new Error(
                    "Invalid response received from server."
                );

            }


            if (!response.ok) {

                throw new Error(
                    result.message || "Product could not be updated."
                );

            }


            console.log("Product Updated:", result);

            setMessage({
                type: "success",
                text: "Product updated successfully!"
            });


        } catch (err) {

            console.error("Product Update Error:", err);

            setMessage({
                type: "error",
                text: err.message || "Something went wrong."
            });

        } finally {

            submitLock.current = false;
            setSubmitting(false);

        }

    };


    const wordCount = product.description.trim()
        ? product.description.trim().split(/\s+/).filter(Boolean).length
        : 0;

    // LOADING SCREEN

    if (loading) {

        return (
            <div className="add-product-page">
                <div className="add-product-content">
                    <h3>Loading product details...</h3>
                </div>
            </div>
        );

    }

    // ERROR SCREEN

    if (error) {

        return (
            <div className="add-product-page">
                <div className="add-product-content">

                    <div className="form-message error">
                        {error}
                    </div>

                    <button
                        className="submit-btn"
                        onClick={() => navigate("/seller/my-products")}
                    >
                        Back to My Products
                    </button>

                </div>
            </div>
        );

    }

    return (

        <div className="add-product-page">

            {/* TOPBAR */}

            <header className="seller-topbar">

                <div>
                    <h2>Update Product</h2>
                    <p>Update your product details on SmartShop.</p>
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

                            <p>
                                Update your existing product information.
                            </p>

                        </div>


                        <div className="form-grid">


                            {/* PRODUCT NAME */}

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


                            {/* PRICE */}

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


                            {/* CATEGORY */}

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


                            {/* STOCK */}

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
                                Existing images are shown below.
                                Select a new image only if you want to replace it.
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
                                                : previews[field]
                                                    ? "Replace Image"
                                                    : "+ Choose Image"}
                                        </span>

                                        <input
                                            type="file"
                                            name={field}
                                            accept="image/jpeg,image/png"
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

                        <button
                            type="button"
                            className="reset-btn"
                            onClick={() => navigate("/seller/my-products")}
                        >
                            Cancel
                        </button>


                        <button
                            type="submit"
                            className="submit-btn"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Updating Product..."
                                : "Update Product"}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

};

export default UpdateProduct;