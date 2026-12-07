import {useEffect} from "react";
import {useNavigate} from "react-router-dom";

const GoogleCallback = () => {

    const navigate = useNavigate();

    useEffect(() => {

        const hash = window.location.hash;
        const params = new URLSearchParams(hash.substring(1));
        const token = params.get("access_token");

        if (token) {

            localStorage.setItem("access_token", token);

            window.history.replaceState(
                null,
                document.title,
                window.location.pathname
            );

            alert("Google Login Successful!");
            navigate("/");

        } else {

            alert("Google Login Failed!");
            navigate("/");

        }

    }, [navigate]);

    return <h3>Logging you in...</h3>;
};

export default GoogleCallback;

