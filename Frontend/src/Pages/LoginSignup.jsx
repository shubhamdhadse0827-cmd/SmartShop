  import React, { useState } from "react";
  import "./LoginSignup.css";
  import { useNavigate } from "react-router-dom";
  import api from "../API/api";

  const LoginSignup = ({ close }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [role, setRole] = useState("ROLE_CUSTOMER");
    const [photo, setPhoto] = useState(null);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState(""); // "success" or "error"
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleGoogleLogin = () => {
      window.location.href = "https://smartshop-6ndk.onrender.com/oauth2/authorization/google";
    };

    const showFormMessage = (msg, type) => {
      setMessage(msg);
      setMessageType(type);
    };

    const uploadProfilePhoto = async (photoFile) => {
      if (!photoFile) {
        return null;
      }

      const formData = new FormData();
      formData.append("file", photoFile);

      const response = await api.post("/api/images/upload", formData);
      return response.data.imageUrl;
};

    const handleSubmit = async (e) => {
      e.preventDefault();
      setMessage("");
      setMessageType("");
      setLoading(true);

      if(isLogin) {
        
        // Login API
  
        try {

          const response = await api.post("/api/auth/login", {
            email: email.trim(),
            password: password            
          });
          
          const result = response.data;
          console.log("Login API Response:", result);

          // Get JWT Token
          const token = result.accessToken;

          // Decode JWT
          const payload = JSON.parse(
            atob(
              token.split(".")[1]
              .replace(/-/g, "+")
              .replace(/_/g, "/")
            )
          );

          // Get Authorities
          const authorities = payload.authorities || [];
          console.log("User Authorities:", authorities);

          // Save Token
          localStorage.setItem("access_token", token);
          window.dispatchEvent(new Event("authChange"));

          // Close Login Form
          close?.();

          // Role Based Redirect
          if (authorities.includes("ROLE_SELLER")) {
            navigate("/seller/dashboard");
          } else {
            navigate("/");
          }
        }
        catch (error) {
          console.error("LoginError: ", error);
           
          if(!error.response) {
            showFormMessage("Unable to connect to the backend server.", "error");
          } else {
            const errorMessage = error.response.data?.message || 
            error.response.data?.detail || 
            "Invalid email or password.";
            
            showFormMessage(errorMessage, "error");
          }   
        } 
        finally {
          setLoading(false);
        }
      }
      else {
        // Signup API
      try {
        const imageUrl = await uploadProfilePhoto(photo);

        const data = { 
          name: name.trim(),
          email: email.trim(),
          password: password,
          phone: phone.trim(),
          imageUrl: imageUrl,
          role: role
        };

        const response = await api.post("/api/auth/signup", data);
        const result = response.data;

        console.log("Signup API Response: ", result);
        showFormMessage("Account created successfully! You can now login.", "success");
      } 
      catch (error) {
        console.error("SignupError: ", error);

        if(!error.response) {
          showFormMessage(error.message || "Unable to connect to the backend server.", "error");
        } else {
          const errorMessage = error.response.data?.message || 
                               error.response.data?.detail || 
                               "Signup failed. Please try again.";
          
          showFormMessage(errorMessage, "error");
        }
      }
      finally {
        setLoading(false);
      }
    }
  };

    return (
      <div className="login-overlay">
        <div className={`login-box ${!isLogin ? "signup-box" : ""}`}>
          <button className="close-btn" onClick={close}>✖</button>

          <h2>
            {isLogin ? "Welcome Back to Website" : "Create Your Account On Website"}
          </h2>

          {message && (
            <div className={`form-message ${messageType}`}>
              {message}
            </div>
        )}

          <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="input-row">
              <input
                type="text" placeholder="Name" value={name}
                onChange={(e) => setName(e.target.value)}
                required autoComplete="name" />

              <input
                type="tel" placeholder="Phone Number" value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required autoComplete="tel" />
            </div>
          )}

          <div className={isLogin ? "login-inputs" : "input-row"}>
            <input 
              type="email" placeholder="Email ID" value={email}
              onChange={(e) => setEmail(e.target.value)}
              required autoComplete="email" />

            <input 
            type={showPassword ? "text" : "password"} placeholder="Password"
            value={password} onChange={(e) => setPassword(e.target.value)}
            required autoComplete="current-password" />
          </div>

          {isLogin && (
            <div className="forgot-password">
              <button type="button" onClick={() => { close?.(); navigate("/forgot-password"); }} >
                Forgot Password?
              </button>
            </div>
          )}

          {!isLogin && (
            <div className="account-type">
              <label htmlFor="role">Account Type:</label>

              <select
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="ROLE_CUSTOMER">Customer</option>
                <option value="ROLE_SELLER">Seller</option>
              </select>
            </div>
          )}
          
          {!isLogin && (
            <div className="photo-selection">
              <span className="photo-title">Profile Photo:</span>

              <label htmlFor="profile-photo" className="custom-file-input">
                <span className="choose-file-btn">Choose File</span>

                <span className="file-name">
                    {photo ? photo.name : "No file selected (Optional)"}
                </span>
              </label>

              <input
                id="profile-photo"
                type="file"
                accept="image/*"
                onChange={(e) => setPhoto(e.target.files[0] || null)}
                hidden
              />
            </div>
          )}

            <div className="password-toggle">
              <label>
                <input
                  type="checkbox"
                  onChange={() => setShowPassword(!showPassword)}
                />
                Show Password
              </label>
            </div>

            <button className="login-btn" type="submit" disabled={loading}>
              {loading ? "Please wait..."
              : isLogin ? "Login" : "Create Account"}
          </button>
          </form>

          <div className="social-login">
            <div className="divider">
              <span>OR</span>
            </div>

            <button type="button" className="google-btn" onClick={handleGoogleLogin}>
               <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google" />

                 Continue with Google
            </button>
          </div>

          <p className="switch-text">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <span onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? " Sign Up" : " Login"}
            </span>
          </p>
        </div>
      </div>
    );
  };

  export default LoginSignup;