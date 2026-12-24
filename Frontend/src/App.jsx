import Navbar from "./Components/Customer/Navbar/Navbar";
import { BrowserRouter, Routes, Route, HashRouter } from "react-router-dom";
import { useLocation } from "react-router-dom";
import Shop from "./Pages/Shop";
import ShopCategory from "./Pages/ShopCategory";
import Product from "./Pages/Product";
import Cart from "./Pages/Cart";
import LoginSignup from "./Pages/LoginSignup";
import Footer from "./Components/Common/Footer/Footer";
import men_banner from "./assets/men_banner.mp4";
import women_banner from "./assets/women_banner.mp4";
import kids_banner from "./assets/kids_banner.mp4";
import ShopContextProvider from "./Context/ShopContext";
import ExploreCollections from "./Components/Customer/ExploreCollections/ExploreCollections";
import OffersPage from "./Components/Customer/OffersPage/OffersPage";
import MyOrders from "./Components/Customer/MyOrders/MyOrders";
import GoogleCallback from "./Pages/GoogleCallback";    
import SellerLayout from "./Components/Seller/Layout/SellerLayout";
import Dashboard from "./Components/Seller/Dashboard/Dashboard";
import AddProduct from "./Components/Seller/AddProduct/AddProduct";
import MyProducts from "./Components/Seller/MyProducts/MyProducts";
import StoreSettings from "./Components/Seller/StoreSettings/StoreSettings";
import Orders from "./Components/Seller/Orders/Orders";
import Inventory from "./Components/Seller/Inventory/Inventory";
import UpdateProduct from "./Components/Seller/UpdateProduct/UpdateProduct";
import ForgotPassword from "./Pages/ForgetPassword/ForgetPassword";
import MyProfile from "./Components/Customer/MyProfile/MyProfile";
import Wishlist from "./Components/Customer/Wishlist/Wishlist";
import Coupons from "./Components/Seller/Coupon/Coupon";
import SellerCoupons from "./Components/Seller/Coupon/Coupon";
import CustomerCoupons from "./Components/Customer/Coupon/Coupon";
import footwear_banner from "./assets/FootWearSale.mp4";
import accessories_banner from "./assets/Accessories.mp4";
import Reviews from "./Components/Customer/Reviews/Reviews";
import SearchResults from "./Pages/SearchResult/SearchResults";
import TrackOrders from "./Components/Customer/MyOrders/TrackOrders";

function AppContent() {
    const location = useLocation();
    const isSellerPage = location.pathname.startsWith("/seller")

  return (
    <>
      {!isSellerPage && <Navbar />}
        <Routes>
          <Route path="/" element={<Shop />} />

          <Route path="/search" element={<SearchResults />} />

          <Route
            path="/mens"
            element={<ShopCategory banner={men_banner} category="men" />}
          />

          <Route path="/womens" element={<ShopCategory banner={women_banner} category="women" />}
          />

          <Route path="/kids" element={<ShopCategory banner={kids_banner} category="kids" />} />

          <Route path="/footwear" element={<ShopCategory banner={footwear_banner} category="footwear" />}/>

          <Route path="/accessories" element={<ShopCategory banner={accessories_banner} category="Accessories"
        />
    }
/>

          <Route path="/product/:productID" element={<Product />} />

          <Route path="/explore" element={<ExploreCollections />} />

          <Route path="/orders" element={<MyOrders />} />

          <Route path="/track-orders" element={<TrackOrders />} />

          <Route path="/cart" element={<Cart />} />

          <Route path="/my-profile" element={<MyProfile />} />

          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/coupons" element={<CustomerCoupons />} />

          <Route path="/loginSignup" element={<LoginSignup />} />

          <Route path="/offers" element={<OffersPage />} />

          <Route path="/reviews" element={<Reviews />} />

          <Route path="/oauth2/callback" element={<GoogleCallback />} />

              {/* SELLER ROUTES */}
          <Route path="/seller" element={<SellerLayout />}>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="add-product" element={<AddProduct />} />
              <Route path="my-products" element={<MyProducts />} />
              <Route path="update-product/:productId" element={<UpdateProduct />} />
              <Route path="store-settings" element={<StoreSettings />} />
              <Route path="orders" element={<Orders />} />
              <Route path="coupons" element={<Coupons />} />
              <Route path="inventory" element={<Inventory />} />
          </Route>

          <Route path="/forgot-password" element={<ForgotPassword />}/>
        </Routes>
      {!isSellerPage && <Footer />}
    </>
  );
}

function App() {

  return (
    <ShopContextProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ShopContextProvider>
  );
}

export default App;