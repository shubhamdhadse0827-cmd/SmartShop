import React, { useContext, useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import "./CartItems.css";
import { ShopContext } from "../../../Context/ShopContext";
import remove from "../../../assets/remove.png";
import { useNavigate } from "react-router-dom";
import api from "../../../API/api";

const CartItems = () => {

    const {
        getTotalCartAmount, all_product, cartItems, removeFromCart,
        addToCart, deleteFromCart, clearCart
    } = useContext(ShopContext);

    const navigate = useNavigate();

    // PROMO CODE
    const [promocode, setPromoCode] = useState("");
    const [discount, setDiscount] = useState(0);
    const [message, setMessage] = useState("");
    const [appliedCouponCode, setAppliedCouponCode] = useState("");
    const [couponDiscountAmount, setCouponDiscountAmount] = useState(null);

    // DELIVERY DETAILS
    const [deliveryDetails, setDeliveryDetails] = useState({
        fullName: "",
        mobileNumber: "",
        houseNo: "",
        address: "",
        city: "",
        pinCode: ""
    });

    // PAYMENT METHOD
    const [paymentMethod, setPaymentMethod] = useState("CASH_ON_DELIVERY");

    // ORDER STATES
    const [orderLoading, setOrderLoading] = useState(false);
    const [orderMessage, setOrderMessage] = useState("");
    const [orderError, setOrderError] = useState("");

    // DUMMY UPI PAYMENT STATES
    const [pendingUpiOrder, setPendingUpiOrder] = useState(null);
    const [paymentConfirmLoading, setPaymentConfirmLoading] = useState(false);

    // CART TOTAL
    const subtotal = getTotalCartAmount();
    const discountAmount = couponDiscountAmount !== null ? couponDiscountAmount : Math.round(subtotal * discount);
    const finalTotal = Math.round(subtotal - discountAmount);

    // PAYMENT OPTIONS
    const paymentOptions = [
        {
            value: "CASH_ON_DELIVERY",
            title: "Cash on Delivery",
            description: "Pay when your order arrives.",
            icon: "💵"
        },
        {
            value: "UPI",
            title: "UPI Payment",
            description: "Pay using UPI apps.",
            icon: "📱"
        },
        {
            value: "CREDIT_CARD",
            title: "Credit Card",
            description: "Pay using your credit card.",
            icon: "💳"
        },
        {
            value: "DEBIT_CARD",
            title: "Debit Card",
            description: "Pay using your debit card.",
            icon: "🏦"
        }
    ];

    // FETCH CUSTOMER PROFILE
    useEffect(() => {

        const fetchCustomerProfile = async () => {

            try {
                const response = await api.get("/api/auth/profile");
                const profile = response.data;

                setDeliveryDetails((prev) => ({
                    ...prev,
                    fullName: profile.name || "",
                    mobileNumber: profile.phone || ""
                }));
            } catch (error) {
                console.error("Profile Fetch Error:", error);
            }
        };

        if (localStorage.getItem("access_token")) {
            fetchCustomerProfile();
        }

    }, []);

    // DELIVERY INPUT CHANGE
    const handleDeliveryChange = (e) => {
        const { name, value } = e.target;
        setDeliveryDetails((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // APPLY PROMO CODE
    const applyPromoCode = async () => {
        const code = promocode.trim().toUpperCase();

        if (!code) {
            setMessage("Please enter a coupon code.");
            return;
        }

        const cartProducts = all_product.filter((product) => Number(cartItems[product.id]) > 0);

        if (cartProducts.length === 0) {
            setMessage("Your cart is empty.");
            return;
        }

        try {
            const requestData = {
                couponCode: code, orderItems: cartProducts.map((product) => ({
                    productId: Number(product.id), quantity: Number(cartItems[product.id])
                }))
            };

            const response = await api.post("/api/coupons/validate", requestData);

            setAppliedCouponCode(response.data.couponCode);
            setCouponDiscountAmount(Number(response.data.discountAmount));
            setDiscount(0);
            setMessage(`${response.data.discountPercentage}% discount applied successfully!`);
        } catch (error) {
            setAppliedCouponCode("");
            setCouponDiscountAmount(null);
            setDiscount(0);

            setMessage(error.response?.data?.message || "Invalid coupon code!");
        }
    };

    // PLACE ORDER
    const handlePlaceOrder = async () => {

        setOrderMessage("");
        setOrderError("");

        // LOGIN CHECK
        if (!localStorage.getItem("access_token")) {
            navigate("/loginSignup");
            return;
        }

        // EMPTY CART CHECK
        const cartProducts = all_product.filter(
            (product) => Number(cartItems[product.id]) > 0
        );

        if (cartProducts.length === 0) {
            setOrderError("Your cart is empty.");
            return;
        }

        // DELIVERY VALIDATION
        const {
            fullName,
            mobileNumber,
            houseNo,
            address,
            city,
            pinCode
        } = deliveryDetails;

        if (
            !fullName.trim() ||
            !mobileNumber.trim() ||
            !houseNo.trim() ||
            !address.trim() ||
            !city.trim() ||
            !pinCode.trim()
        ) {
            setOrderError("Please fill in all delivery details.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(mobileNumber.trim())) {
            setOrderError("Please enter a valid 10-digit mobile number.");
            return;
        }

        if (!/^\d{6}$/.test(pinCode.trim())) {
            setOrderError("Please enter a valid 6-digit PIN code.");
            return;
        }

        if (!paymentMethod) {
            setOrderError("Please select a payment method.");
            return;
        }

        try {
            setOrderLoading(true);

            const shippingAddress =
                `Name: ${fullName.trim()}, ` +
                `Mobile: ${mobileNumber.trim()}, ` +
                `House No: ${houseNo.trim()}, ` +
                `Address: ${address.trim()}, ` +
                `City: ${city.trim()}, ` +
                `PIN Code: ${pinCode.trim()}`;

            const requestData = {
                orderItems: cartProducts.map((product) => ({
                    productId: Number(product.id),
                    quantity: Number(cartItems[product.id])
                })),
                paymentMethod,
                shippingAddress,
                couponCode: appliedCouponCode || null
            };

            const response = await api.post(
                "/api/orders/customer/place-order",
                requestData
            );

            const createdOrder = response.data;

            if (paymentMethod === "UPI") {

                setPendingUpiOrder({
                    orderId: createdOrder.orderId,
                    orderNumber: createdOrder.orderNumber,
                    totalAmount: createdOrder.totalAmount
                });
                return;
            }

            // CLEAR CART AFTER SUCCESS
            clearCart();

            setPromoCode("");
            setDiscount(0);
            setMessage("");

            setAppliedCouponCode("");
            setCouponDiscountAmount(null);

            setOrderMessage(
                `Order placed successfully! Order Number: ${response.data.orderNumber || response.data.orderId
                }`
            );
        } catch (error) {
            console.error("Place Order Error:", error);
            setOrderError(
                error.response?.data?.message ||
                error.response?.data ||
                "Unable to place your order. Please try again."
            );
        } finally {
            setOrderLoading(false);
        }

    };

    // CONFIRM DUMMY UPI PAYMENT
    const handleConfirmUpiPayment = async () => {
        if (!pendingUpiOrder) return;

        try {
            setPaymentConfirmLoading(true);
            setOrderError("");

            const response = await api.post(
                `/api/orders/customer/${pendingUpiOrder.orderId}/dummy-payment/confirm`
            );

            // CLEAR CART AFTER PAYMENT CONFIRMATION
            clearCart();

            setPromoCode("");
            setDiscount(0);
            setMessage("");
            setAppliedCouponCode("");
            setCouponDiscountAmount(null);

            setPendingUpiOrder(null);

            setOrderMessage(`Payment successful! Order Number: ${response.data.orderNumber || response.data.orderId}`);
        } catch (error) {
            console.error("UPI Payment Confirmation Error:", error);
            setOrderError(error.response?.data?.message || "Payment confirmation failed. Please try again.");
        } finally {
            setPaymentConfirmLoading(false);
        }
    };

    return (

        <div className="cartitems">

            {/* CART HEADER */}

            <div className="cartitems-format-main">

                <p>Products</p>
                <p>Title</p>
                <p>Price</p>
                <p>Quantity</p>
                <p>Total</p>
                <p>Remove</p>

            </div>

            <hr />

            {/* CART PRODUCTS */}

            {all_product.map((product) => {

                if (Number(cartItems[product.id]) > 0) {

                    return (

                        <div key={product.id}>

                            <div className="cartitems-format cartitems-format-main">

                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="carticon-product-icon"
                                />

                                <p>{product.name}</p>

                                <p>Rs. {product.new_price}</p>

                                <div className="cartitems-quantity">

                                    <button
                                        onClick={() => removeFromCart(product.id)}
                                    >
                                        -
                                    </button>

                                    <span>{cartItems[product.id]}</span>

                                    <button
                                        onClick={() => addToCart(product.id)}
                                    >
                                        +
                                    </button>

                                </div>

                                <p>
                                    Rs. {
                                        product.new_price *
                                        cartItems[product.id]
                                    }
                                </p>

                                <img
                                    src={remove}
                                    alt="Remove product"
                                    className="cartitem-remove-icon"
                                    onClick={() => deleteFromCart(product.id)}
                                />

                            </div>

                            <hr />

                        </div>

                    );

                }

                return null;
            })}

            {/* DELIVERY AND TOTAL SECTION */}
            <div className="cartitems-down">

                {/* DELIVERY DETAILS */}

                <div className="delivery-details">

                    <h2>Delivery Details</h2>

                    <input
                        type="text"
                        name="fullName"
                        placeholder="Full Name"
                        value={deliveryDetails.fullName}
                        onChange={handleDeliveryChange}
                    />

                    <input
                        type="tel"
                        name="mobileNumber"
                        placeholder="Mobile Number"
                        value={deliveryDetails.mobileNumber}
                        onChange={handleDeliveryChange}
                    />

                    <input
                        type="text"
                        name="houseNo"
                        placeholder="House / Flat No."
                        value={deliveryDetails.houseNo}
                        onChange={handleDeliveryChange}
                    />

                    <input
                        type="text"
                        name="address"
                        placeholder="Street / Area / Locality"
                        value={deliveryDetails.address}
                        onChange={handleDeliveryChange}
                    />

                    <input
                        type="text"
                        name="city"
                        placeholder="City"
                        value={deliveryDetails.city}
                        onChange={handleDeliveryChange}
                    />

                    <input
                        type="text"
                        name="pinCode"
                        placeholder="PIN Code"
                        value={deliveryDetails.pinCode}
                        onChange={handleDeliveryChange}
                    />

                </div>

                <div className="cart-divider"></div>

                {/* CART TOTALS */}

                <div className="cartitems-total">

                    <h1>Cart Totals</h1>

                    <div className="cartitems-total-items">

                        <p>Subtotal</p>
                        <p>Rs. {subtotal}</p>

                    </div>

                    <hr />

                    <div className="cartitems-total-items">

                        <p>Discount</p>
                        <p>- Rs. {discountAmount}</p>

                    </div>

                    <hr />

                    <div className="cartitems-total-items">

                        <p>Shipping Fee</p>
                        <p>Free</p>

                    </div>

                    <hr />

                    <div className="cartitems-total-items">

                        <p>Total</p>
                        <p>Rs. {finalTotal}</p>

                    </div>

                    {/* PROMO CODE */}

                    <div className="cartitems-promocode">

                        <p>If you have a promo code, enter here</p>

                        <div className="cartitems-promobox">

                            <input
                                type="text"
                                placeholder="Enter promo code"
                                value={promocode}
                                onChange={(e) => {
                                    setPromoCode(e.target.value);
                                    setAppliedCouponCode("");
                                    setCouponDiscountAmount(null);
                                    setMessage("");
                                }}
                            />

                            <button onClick={applyPromoCode}>
                                Apply
                            </button>

                        </div>

                        {message && <p>{message}</p>}

                    </div>

                </div>

            </div>

            {/* PAYMENT METHOD */}
            <div className="payment-method">

                <h2>Select Payment Method</h2>

                <p className="payment-subtitle">
                    Choose how you would like to pay for your order.
                </p>

                <div className="payment-options">

                    {paymentOptions.map((option) => (

                        <label
                            key={option.value}
                            className={`payment-option ${paymentMethod === option.value
                                ? "selected"
                                : ""
                                }`}
                        >

                            <input
                                type="radio"
                                name="paymentMethod"
                                value={option.value}
                                checked={paymentMethod === option.value}
                                onChange={(e) =>
                                    setPaymentMethod(e.target.value)
                                }
                            />

                            <span className="payment-icon">
                                {option.icon}
                            </span>

                            <span className="payment-info">

                                <strong>{option.title}</strong>

                                <small>{option.description}</small>

                            </span>

                        </label>

                    ))}

                </div>

            </div>

            {/* ORDER MESSAGES */}

            {orderError && (

                <div className="order-error">
                    {String(orderError)}
                </div>

            )}

            {orderMessage && (

                <div className="order-success">
                    {orderMessage}
                </div>

            )}

            {/* CHECKOUT BUTTONS */}

            <div className="checkout-center">

                <button
                    className="continue-btn"
                    onClick={() => navigate("/mens")}
                >
                    CONTINUE SHOPPING
                </button>

                <button
                    className="checkout-btn"
                    onClick={handlePlaceOrder}
                    disabled={orderLoading}
                >

                    {orderLoading
                        ? "PLACING ORDER..."
                        : "PLACE ORDER"
                    }

                </button>

            </div>

            {/* DUMMY UPI PAYMENT MODAL */}
            {pendingUpiOrder && (

                <div className="upi-modal-overlay">
                    <div className="upi-modal">

                        <button className="upi-close-btn" onClick={() => setPendingUpiOrder(null)}
                            disabled={paymentConfirmLoading}>
                            ×
                        </button>

                        <h2>Complete Your UPI Payment</h2>
                        <p className="upi-modal-subtitle">Scan the QR code below to simulate your payment.</p>

                        <div className="upi-qr-container">
                            <QRCodeSVG
                                value={
                                    `SMARTSHOP-DUMMY|ORDER:${pendingUpiOrder.orderId}` +
                                    `|AMOUNT:${pendingUpiOrder.totalAmount}`
                                }
                                size={200}
                                level="H"
                            />
                        </div>

                        <div className="upi-order-info">
                            <p>Order Number: <strong> {pendingUpiOrder.orderNumber}</strong></p>
                            <p>Amount: <strong> Rs. {pendingUpiOrder.totalAmount}</strong></p>
                            <p className="upi-demo-note">This is a demo QR code. No actual money will be transferred.</p>
                        </div>

                        <button className="upi-confirm-btn" onClick={handleConfirmUpiPayment} disabled={paymentConfirmLoading}>
                            {paymentConfirmLoading
                                ? "CONFIRMING PAYMENT..."
                                : "I HAVE COMPLETED PAYMENT"
                            }
                        </button>

                        <p className="upi-modal-footer">Payment confirmation is simulated for SmartShop demo.</p>
                    </div>

                </div>
            )}
        </div>
    );
};
export default CartItems;