import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function Signup() {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [errors, setErrors] = useState({});


    const validateForm = () => {

        const newErrors = {};

        // Name validation
        if (!name.trim()) {
            newErrors.name = "Name is required";
        } 
        else if (!/^[A-Za-z\s]+$/.test(name)) {
            newErrors.name = "Name can contain only letters";
        }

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
        else if (password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
        }

        // Confirm password
        if (!confirmPassword) {
            newErrors.confirmPassword = "Please confirm your password";
        } 
        else if (password !== confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        // Validate before sending request
        if (!validateForm()) {
            return;
        }

        try {

            const response = await axios.post(
                "http://localhost:3002/api/auth/signup",
                {
                    username: name,
                    email: email,
                    password: password
                },
                {
                    withCredentials: true
                }
            );

            if (response.data.success) {

                toast.success("Signup successful!");

                navigate("/login");

            } else {

                toast.error(response.data.message);
            }

        } catch (error) {

            toast.error(
                error.response?.data?.message || "Signup failed"
            );
        }
    };


    return (
        <div className="signup-container">

            <div className="signup-box">

                <h2>Create Account</h2>

                <p>Create your Zerodha account</p>


                <form onSubmit={handleSubmit}>

                    {/* NAME */}

                    <div className="form-group">

                        <label>Name</label>

                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={name}
                            className={errors.name ? "input-error" : ""}
                            onChange={(e) => {
                                setName(e.target.value);

                                if (errors.name) {
                                    setErrors({
                                        ...errors,
                                        name: ""
                                    });
                                }
                            }}
                        />

                        {errors.name && (
                            <p className="error-message">
                                {errors.name}
                            </p>
                        )}

                    </div>


                    {/* EMAIL */}

                    <div className="form-group">

                        <label>Email</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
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


                    {/* CONFIRM PASSWORD */}

                    <div className="form-group">

                        <label>Confirm Password</label>

                        <input
                            type="password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            className={
                                errors.confirmPassword
                                    ? "input-error"
                                    : ""
                            }
                            onChange={(e) => {
                                setConfirmPassword(e.target.value);

                                if (errors.confirmPassword) {
                                    setErrors({
                                        ...errors,
                                        confirmPassword: ""
                                    });
                                }
                            }}
                        />

                        {errors.confirmPassword && (
                            <p className="error-message">
                                {errors.confirmPassword}
                            </p>
                        )}

                    </div>


                    <button type="submit">
                        Sign Up
                    </button>

                </form>


                <p className="login-link">
                    Already have an account?{" "}
                    <a href="/login">Login</a>
                </p>

            </div>

        </div>
    );
}

export default Signup;