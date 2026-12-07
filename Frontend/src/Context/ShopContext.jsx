import React, {createContext, useState, useEffect} from "react"; 
import api from "../API/api";
export const ShopContext = createContext(null);

const ShopContextProvider =  (props) =>{
    const [all_product, setAllProduct] = useState([]);
    const [activeOffers, setActiveOffers] = useState([]);
    const [cartItems, setCartItems] = useState(() => {
        try {
            const savedCart = localStorage.getItem("smartshop_cart");
            return savedCart ? JSON.parse(savedCart) : {};
        } catch (error) {
            console.error("Cart Loading Error:", error);
            return {};
        }
    });

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await api.get("/api/products");
                
                const products = response.data.map((product) => ({
                    ...product,
                    id: product.productId,
                    name: product.productName,
                    image: product.image1Url,
                    new_price: product.price
                }));
                setAllProduct(products);
            }
            catch(error) {
                console.error("Products Fetch Error: ", error);
            }
        };
        fetchProducts();
    }, []);  

    // === FETCH ACTIVE PRODUCT OFFERS ===
    useEffect(() => {
        const fetchActiveOffers = async () => {
            try {
                const response = await api.get("/api/product-offers/active");
                setActiveOffers(response.data);
            } catch (error) {
                console.error("Active Offers Fetch Error:", error);
            }
        };

        fetchActiveOffers();
    }, []);

    useEffect(() => {
        localStorage.setItem(
            "smartshop_cart",
            JSON.stringify(cartItems)
        );
    }, [cartItems]);
    
    const addToCart = (itemId) => {
        setCartItems((prev) => ({
            ...prev,
            [itemId]: (prev[itemId] || 0) + 1
        }));
    };

    const removeFromCart = (itemId) => {
        setCartItems((prev) => ({
            ...prev,
            [itemId]: Math.max((prev[itemId] || 0) - 1, 0)
        }));
    };

    // Remove complete product from cart
    const deleteFromCart = (itemId) => {
        setCartItems((prev) => {
            const updatedCart = { ...prev };
            delete updatedCart[itemId];
            return updatedCart;
        });
    };

    const clearCart = () => {
        setCartItems({});
    };

    const getTotalCartAmount = () =>{
        let totalAmount = 0;
        for(const item in cartItems)
        {
            if(cartItems[item] > 0){

                const itemInfo = all_product.find(
                    (product) => product.id === Number(item)    
                );
                
                if(itemInfo) {
                    totalAmount += Number(itemInfo.price) * cartItems[item];
                }
            }
        }
        return totalAmount;
    }

    const getTotalCartItems = () =>{
        let totalItems = 0;
        for(const item in cartItems)
        {
            if(cartItems[item]>0){
                totalItems += cartItems[item];
            }
        }
        return totalItems;   
    }

    // === GET OFFER BY PRODUCT ID ===
    const getProductOffer = (productId) => {
        return activeOffers.find(
            (offer) => offer.productId === Number(productId)
        );
    };

    const contextValue = {
                            getTotalCartItems, getTotalCartAmount, all_product, activeOffers, getProductOffer, 
                            cartItems, addToCart, removeFromCart, deleteFromCart, clearCart
                         };  
    
    return (
        <ShopContext.Provider value={contextValue}>
            {props.children}
        </ShopContext.Provider>
    ) 
}

export default ShopContextProvider;
