import Heading from "../../Component/basic/heading";
import HexagonImage from "../../Component/Design/hexaImage";
import Logo from "../../assets/brand/hexagon-logo.png";
import LogoTitle from "../../assets/brand/fa-internationals-logo.png";
import "../../App.css";
import { Link, useNavigate } from "react-router-dom";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut } from "firebase/auth";
import { getFirestore, doc, setDoc } from "firebase/firestore";
import { UserContext } from "../../context/userContext";
import { useContext, useState } from "react";
import { Button } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { Helmet } from "react-helmet";

const Auth = () => {
    const navigate = useNavigate();
    const { user } = useContext(UserContext);

    const [loading, setLoading] = useState(false);

    // Google signup start
    const GoogleSignup = async () => {
        setLoading(true); // Start loading here
        const auth = getAuth();
        const provider = new GoogleAuthProvider();

        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            // Extract user info

            const userInfo = {
                username: user.displayName,
                photoUrl: user.photoURL,
                email: user.email,
                id: user.uid,
                userType: "user",
            };

            // Store user data in Firestore
            const db = getFirestore();
            await setDoc(doc(db, "users", user.uid), userInfo);

            // Store user data in local storage
            localStorage.setItem("userData", JSON.stringify([userInfo]));
            navigate(-1);
        } catch (error) {
            const errorMessage = error.message;
            console.error("Error during sign-in: ", errorMessage);
        } finally {
            setLoading(false); // Stop loading here
        }
    };
    // Google signup end

    const handleSignOut = async () => {
        const auth = getAuth();
        try {
            await signOut(auth);
            // Clear user data from local storage
            localStorage.removeItem("userData");
            navigate("/");
        } catch (error) {
            console.error("Error during sign-out: ", error.message);
        }
    };

    return (
        <>
            <Helmet>
                <meta name="description" content="FA Internationals is a full-service digital product and services agency dedicated to helping businesses thrive in the digital world." />
                <meta name="keywords" content="FA Internationals, software development, digital marketing, SEO services, website development, FA International" />
                <meta property="og:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta property="og:description" content="FA Internationals offers digital services like software development, SEO optimization, and digital marketing." />
                <meta property="og:image" content={LogoTitle} />
                <meta name="twitter:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta name="twitter:description" content="FA Internationals offers digital services to help businesses excel." />
                <title>FA Internationals - Your Business Our Responsibility</title>
            </Helmet>
            {!user.isLogin ? (
                <section className="min-h-screen flex items-center justify-center">
                    <div className="flex items-center justify-center w-full py-10 mx-5 sm:py-16 lg:py-24">
                        <div className="xl:mx-auto w-full max-w-lg">
                            <div className="mb-2 flex justify-center">
                                <HexagonImage src={Logo} />
                            </div>
                            <Heading text={"Continue with"} classes={"text-center text-xl mb-4"} />
                            <div className="mt-3 space-y-3">
                                <button
                                    onClick={GoogleSignup}
                                    type="button"
                                    className="relative inline-flex w-full items-center justify-center rounded-md border border-gray-400 bg-white px-3.5 py-2.5 font-semibold text-gray-700 transition-all duration-200 hover:bg-gray-100 hover:text-black focus:bg-gray-100 focus:text-black focus:outline-none"
                                >
                                    <svg className="me-2" xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" width="20">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                        <path d="M1 1h22v22H1z" fill="none" />
                                    </svg>
                                    Continue with Google
                                </button>

                                <div className="line-container">
                                    <span className="line"></span>
                                    <span className="text">Or continue with email</span>
                                    <span className="line"></span>
                                </div>

                                <Link to={"/auth/signup"}>
                                    <button
                                        type="button"
                                        className="my-2 relative inline-flex w-full items-center justify-center rounded-md border border-gray-400 bg-white px-3.5 py-2.5 font-semibold text-gray-700 transition-all duration-200 hover:bg-gray-100 hover:text-black focus:bg-gray-100 focus:text-black focus:outline-none"
                                    >
                                        Sign Up
                                    </button>
                                </Link>
                                <Link to={"/auth/signin"}>
                                    <button
                                        type="button"
                                        className="my-2 relative inline-flex w-full items-center justify-center rounded-md border border-gray-400 bg-white px-3.5 py-2.5 font-semibold text-gray-700 transition-all duration-200 hover:bg-gray-100 hover:text-black focus:bg-gray-100 focus:text-black focus:outline-none"
                                    >
                                        Sign In
                                    </button>
                                </Link>
                            </div>
                        </div>
                    </div>
                </section>
            ) : (
                <section className="min-h-screen flex items-center justify-center">
                    <div className="flex items-center justify-center w-full py-10 mx-5 sm:py-16 lg:py-24">
                        <div className="xl:mx-auto w-full max-w-lg">
                            <div className="mb-2 flex justify-center">
                                <HexagonImage src={Logo} />
                            </div>
                            <Heading textTwo={"You are already signed in"} classes={"text-center text-xl mb-4"} />
                            <p className="text-center">{user.email}<br /> To create a new account, please sign out from your current account.</p>
                            <div>
                                <Button
                                    type="dark" // Make sure to set button type to primary
                                    icon={<LogoutOutlined />} // Add the icon
                                    loading={loading} // Manage loading state
                                    onClick={handleSignOut} // Call handleSignOut function on click
                                    block // Full width button
                                    className="w-full py-2 text-white my-4 bg-red-600 hover:bg-red-700" // Adjust the button styles as needed
                                >
                                    Sign out
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>
            )}
        </>
    );
};

export default Auth;
