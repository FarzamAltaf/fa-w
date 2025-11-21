import { Link, useNavigate } from "react-router-dom";
import Heading from "../../Component/basic/heading";
import HexagonImage from "../../Component/Design/hexaImage";
import Logo from "../../assets/brand/hexagon-logo.png";
import LogoTitle from "../../assets/brand/fa-internationals-logo.png";
import { useContext, useState } from "react";
import { message, Button } from 'antd'; // Import Button from antd
import { LoginOutlined, LogoutOutlined } from '@ant-design/icons'; // Import the icon
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db } from "../../utils/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { UserContext } from "../../context/userContext";
import { Helmet } from "react-helmet";

const Signin = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();
    const { user } = useContext(UserContext);

    const handleSignIn = async (event) => {
        event.preventDefault();

        // Validation checks
        if (email === "" || password === "") {
            messageApi.open({
                type: 'error',
                content: 'Please fill in all fields.',
            });
            return;
        }

        // Set loading state
        setLoading(true);

        try {
            // Sign in with email and password
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            userCredential.user;

            // Fetch user data from Firestore
            const q = query(collection(db, "users"), where("email", "==", email));
            const querySnapshot = await getDocs(q);

            const userDataArray = [];
            querySnapshot.forEach((doc) => {
                userDataArray.push({ id: doc.id, ...doc.data() }); // Add user ID and data to the array
            });

            if (userDataArray.length > 0) {
                // Store user data in localStorage
                localStorage.setItem("userData", JSON.stringify(userDataArray));
                messageApi.open({
                    type: 'success',
                    content: 'Sign in successful! Redirecting...',
                });
                navigate(-2); // Redirect to dashboard or desired route
            } else {
                messageApi.open({
                    type: 'error',
                    content: 'User data not found.',
                });
            }
        } catch (error) {
            console.error("Error during sign in: ", error);
            messageApi.open({
                type: 'error',
                content: 'Error signing in. Please check your email and password.',
            });
        } finally {
            // Reset loading state
            setLoading(false);
        }
    };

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
                <title>Signin | FA Internationals</title>
            </Helmet>
            {!user.isLogin ? (
                <section className="min-h-screen flex items-center justify-center">
                    {contextHolder}
                    <div className="flex items-center justify-center py-10 sm:py-16 lg:py-24 w-full">
                        <div className="xl:mx-auto w-full px-4 max-w-sm 2xl:max-w-md">
                            <div className="mb-2 flex justify-center">
                                <HexagonImage src={Logo} />
                            </div>
                            <Heading text={"Sign in"} classes={"text-center text-3xl mb-4"} />
                            <p className="mt-2 text-center text-sm text-gray-600 ">
                                <span className="me-1">Don{"'"}t have an account?</span>
                                <span className="font-semibold text-black transition-all duration-200">
                                    <Link to={"/auth/signup"}>
                                        Create a free account
                                    </Link>
                                </span>
                            </p>
                            <form onSubmit={handleSignIn} className="mt-8 w-full">
                                <div className="space-y-5">
                                    <div>
                                        <label htmlFor="email" className="text-base font-medium text-gray-900">
                                            Email address
                                        </label>
                                        <div className="mt-2">
                                            <input
                                                type="email"
                                                id="email"
                                                className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:ring-offset-1"
                                                placeholder="Email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="password" className="text-base font-medium text-gray-900">
                                                Password
                                            </label>
                                        </div>
                                        <div className="mt-2">
                                            <input
                                                type="password"
                                                id="password"
                                                className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:ring-offset-1"
                                                placeholder="Password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Button
                                            type="dark" // Make sure to set button type to primary
                                            icon={<LoginOutlined />} // Add the icon
                                            loading={loading} // Manage loading state
                                            onClick={handleSignIn} // Call handleSignIn function on click
                                            block // Full width button
                                            className="w-full py-2 text-white bg-slate-900 hover:bg-black" // Adjust the button styles as needed
                                        >
                                            Get Started
                                        </Button>
                                    </div>
                                </div>
                            </form>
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

export default Signin;
