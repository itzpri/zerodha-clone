import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function Login() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [errors, setErrors] = useState({});


    const validateForm = () => {

        const newErrors = {};

        // Email validation
        if (!email.trim()) {
            newErrors.email = "Email is required";
        }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = "Enter a valid email address";
        }

        // Password validation
        if (!password) {
            newErrors.password = "Password is required";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
        return;
    }

    try {
        const response = await axios.post(
            "http://localhost:3002/api/auth/login",
            {
                email,
                password
            },
            {
                withCredentials: true
            }
        );

        console.log("Login response:", response.data);

        if (response.data.success) {
            toast.success("Login successful!");
            window.location.href = "http://localhost:3001";
        } else {
            setErrors({
                email: response.data.message,
                password: response.data.message
            });
        }

    } catch (error) {
        console.error("Login error:", error);

        const message =
            error.response?.data?.message ||
            "Incorrect email or password";

        setErrors({
            email: message,
            password: message
        });
    }
};
    
    return (
        <div className="login-container">

            <div className="login-box">

                <h2>Login</h2>

                <p>Login to your Zerodha account</p>


                <form onSubmit={handleSubmit}>

                    {/* EMAIL */}

                    <div className="form-group">

                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            autoComplete="off"
                            className={errors.email ? "input-error" : ""}
                            onChange={(e) => {

                                setEmail(e.target.value);

                                if (errors.email) {
                                    setErrors({
                                        ...errors,
                                        email: ""
                                    });
                                }

                            }}
                        />

                        {errors.email && (
                            <p className="error-message">
                                {errors.email}
                            </p>
                        )}

                    </div>


                    {/* PASSWORD */}

                    <div className="form-group">

                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            autoComplete="new-password"
                            className={errors.password ? "input-error" : ""}
                            onChange={(e) => {

                                setPassword(e.target.value);

                                if (errors.password) {
                                    setErrors({
                                        ...errors,
                                        password: ""
                                    });
                                }

                            }}
                        />

                        {errors.password && (
                            <p className="error-message">
                                {errors.password}
                            </p>
                        )}

                    </div>


                    <button type="submit">
                        Login
                    </button>

                </form>


                <p className="signup-link">
                    Don't have an account?{" "}
                    <a href="/signup">Sign up</a>
                </p>

            </div>

        </div>
    );
}

export default Login;