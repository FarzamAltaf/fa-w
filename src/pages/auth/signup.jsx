import { Link, useNavigate } from "react-router-dom";
import Heading from "../../Component/basic/heading";
import HexagonImage from "../../Component/Design/hexaImage";
import Logo from "../../assets/brand/hexagon-logo.png";
import LogoTitle from "../../assets/brand/fa-internationals-logo.png";
import { useContext, useState } from "react";
import { CheckCircleOutlined, CloseCircleOutlined, LoginOutlined, LogoutOutlined } from "@ant-design/icons";
import { createUserWithEmailAndPassword, sendEmailVerification, fetchSignInMethodsForEmail, getAuth, signOut } from "firebase/auth";
import { auth, db } from "../../utils/firebase";
import { Button, message } from 'antd';
import { Button as AntButton } from 'antd';
import { collection, getDocs, query, where } from "firebase/firestore";
import { UserContext } from "../../context/userContext";
import bcrypt from 'bcryptjs';
import { Helmet } from "react-helmet";

const Signup = () => {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordStrength, setPasswordStrength] = useState("");
    const { user } = useContext(UserContext);
    const [passwordCriteria, setPasswordCriteria] = useState({
        minLength: false,
        hasUpperCase: false,
        hasLowerCase: false,
        hasNumbers: false,
        hasSpecialChars: false,
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [messageApi, contextHolder] = message.useMessage();

    const validateEmail = (email) => {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    };


    const validatePassword = (password) => {
        const minLength = password.length >= 6;
        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumbers = /\d/.test(password);
        const hasSpecialChars = /[!@#$%^&*(),.?":{}|<>]/.test(password);

        setPasswordCriteria({
            minLength,
            hasUpperCase,
            hasLowerCase,
            hasNumbers,
            hasSpecialChars,
        });

        let strength = 0;
        if (minLength) strength++;
        if (hasUpperCase) strength++;
        if (hasLowerCase) strength++;
        if (hasNumbers) strength++;
        if (hasSpecialChars) strength++;

        if (strength === 1) {
            setPasswordStrength("Weak");
        } else if (strength === 2) {
            setPasswordStrength("Moderate");
        } else if (strength === 3) {
            setPasswordStrength("Strong");
        } else if (strength === 4) {
            setPasswordStrength("Very Strong");
        }

        return strength === 4;
    };

    const SignupFunction = async (event) => {
        event.preventDefault();

        // Validation checks
        if (username === "" || email === "" || password === "") {
            messageApi.open({
                type: 'error',
                content: 'Please fill in all fields.',
            });
            return;
        }

        if (!validateEmail(email)) {
            messageApi.open({
                type: 'error',
                content: 'Please enter a valid email address.',
            });
            return;
        }

        // Check if all password criteria are fulfilled
        const allCriteriaMet = Object.values(passwordCriteria).every(Boolean);
        if (!allCriteriaMet) {
            messageApi.open({
                type: 'error',
                content: 'Please ensure all password requirements are met.',
            });
            return;
        }

        // Check if the email is already in use
        try {
            const signInMethods = await fetchSignInMethodsForEmail(auth, email);
            if (signInMethods.length > 0) {
                messageApi.open({
                    type: 'error',
                    content: 'This email is already in use. Please use a different email.',
                });
                return;
            }
        } catch (err) {
            messageApi.open({
                type: 'error',
                content: 'Error checking email. Please try again.',
            });
            return;
        }

        // Set loading state
        setLoading(true);

        try {
            // Create user with email and password
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            localStorage.setItem("pendingUserData", JSON.stringify({
                username,
                email,
                password: await bcrypt.hash(password, 10),
            }));

            await sendEmailVerification(user);
            messageApi.open({
                type: 'success',
                content: 'Account created! Please check your email to verify your account.',
            });
            navigate("/auth/verify", { replace: true });

            // auth.onAuthStateChanged(async (user) => {
            //     if (user && user.emailVerified) {
            //         await setDoc(doc(db, "users", user.uid), {
            //             id: user.uid,
            //             username: username,
            //             email: email,
            //             userType: "user",
            //             photoUrl: "https://www.uniquemedical.com.au/wp-content/uploads/2024/03/Default_pfp.svg.png",
            //             password: await bcrypt.hash(password, 10),
            //         });
            //     }
            // });

        } catch (error) {
            console.error("Error during signup: ", error);
            messageApi.open({
                type: 'error',
                content: 'Error signing up. Please try again.',
            });
        } finally {
            // Reset loading state
            setLoading(false);
        }


        try {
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
                <title>Signup | FA Internationals</title>
            </Helmet>
            {!user.isLogin ? (

                <section className="min-h-screen flex items-center justify-center">
                    {contextHolder}
                    <div className="flex items-center justify-center py-10 sm:py-16 lg:py-24 w-full">
                        <div className="xl:mx-auto w-full px-4 max-w-sm 2xl:max-w-md">
                            <div className="mb-2 flex justify-center">
                                <HexagonImage src={Logo} />
                            </div>
                            <Heading text={"Sign up"} classes={"text-center text-3xl mb-4"} />
                            <p className="mt-2 text-center text-sm text-gray-600 ">
                                <span className="me-1">Have an account?</span>
                                <span className="font-semibold text-black transition-all duration-200">
                                    <Link to={"/auth/signin"}>
                                        Sign in here
                                    </Link>
                                </span>
                            </p>
                            <form action="#" method="POST" className="mt-8 w-full">
                                <div className="space-y-5">
                                    <div>
                                        <label htmlFor="" className="text-base font-medium text-gray-900">
                                            Username
                                        </label>
                                        <div className="mt-2">
                                            <input
                                                className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                                                type="text"
                                                placeholder="Username"
                                                onChange={(e) => setUsername(e.target.value)}
                                                value={username}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label htmlFor="" className="text-base font-medium text-gray-900">
                                            Email address
                                        </label>
                                        <div className="mt-2">
                                            <input
                                                className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                                                type="email"
                                                placeholder="Email"
                                                onChange={(e) => setEmail(e.target.value)}
                                                value={email}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <label htmlFor="" className="text-base font-medium text-gray-900">
                                                Password
                                            </label>
                                        </div>
                                        <div className="mt-2">
                                            <input
                                                className="flex h-10 w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                                                type="password"
                                                placeholder="Password"
                                                onChange={(e) => {
                                                    const passwordValue = e.target.value;
                                                    setPassword(passwordValue);
                                                    validatePassword(passwordValue); // Update strength on change
                                                }}
                                                value={password}
                                            />
                                        </div>
                                        {/* Password Strength Levels */}
                                        {passwordStrength && (
                                            <p className={`mt-2 text-sm ${passwordStrength === "Very Strong" ? 'text-green-600' : passwordStrength === "Strong" ? 'text-yellow-500' : 'text-red-500'}`}>
                                                Password Strength: {passwordStrength}
                                            </p>
                                        )}
                                        <p className="mt-2 text-xs text-gray-500">
                                            To create a strong password:
                                            <ul className="list-disc pl-5">
                                                <li className="flex items-center">
                                                    <span className={`flex items-center justify-center w-3 h-3 rounded-full ${passwordCriteria.minLength ? 'bg-green-600' : 'bg-red-600'}`}>
                                                        {passwordCriteria.minLength ? <CheckCircleOutlined className="text-white text-xs" /> : <CloseCircleOutlined className="text-white text-xs" />}
                                                    </span>
                                                    <span className={`ml-1 text-xs ${passwordCriteria.minLength ? 'text-green-600' : 'text-red-600'}`}>
                                                        Use at least 6 characters
                                                    </span>
                                                </li>
                                                <li className="flex items-center">
                                                    <span className={`flex items-center justify-center w-3 h-3 rounded-full ${passwordCriteria.hasUpperCase ? 'bg-green-600' : 'bg-red-600'}`}>
                                                        {passwordCriteria.hasUpperCase ? <CheckCircleOutlined className="text-white text-xs" /> : <CloseCircleOutlined className="text-white text-xs" />}
                                                    </span>
                                                    <span className={`ml-1 text-xs ${passwordCriteria.hasUpperCase ? 'text-green-600' : 'text-red-600'}`}>
                                                        Include uppercase letters
                                                    </span>
                                                </li>
                                                <li className="flex items-center">
                                                    <span className={`flex items-center justify-center w-3 h-3 rounded-full ${passwordCriteria.hasLowerCase ? 'bg-green-600' : 'bg-red-600'}`}>
                                                        {passwordCriteria.hasLowerCase ? <CheckCircleOutlined className="text-white text-xs" /> : <CloseCircleOutlined className="text-white text-xs" />}
                                                    </span>
                                                    <span className={`ml-1 text-xs ${passwordCriteria.hasLowerCase ? 'text-green-600' : 'text-red-600'}`}>
                                                        Include lowercase letters
                                                    </span>
                                                </li>
                                                <li className="flex items-center">
                                                    <span className={`flex items-center justify-center w-3 h-3 rounded-full ${passwordCriteria.hasNumbers ? 'bg-green-600' : 'bg-red-600'}`}>
                                                        {passwordCriteria.hasNumbers ? <CheckCircleOutlined className="text-white text-xs" /> : <CloseCircleOutlined className="text-white text-xs" />}
                                                    </span>
                                                    <span className={`ml-1 text-xs ${passwordCriteria.hasNumbers ? 'text-green-600' : 'text-red-600'}`}>
                                                        Include numbers
                                                    </span>
                                                </li>
                                                <li className="flex items-center">
                                                    <span className={`flex items-center justify-center w-3 h-3 rounded-full ${passwordCriteria.hasSpecialChars ? 'bg-green-600' : 'bg-red-600'}`}>
                                                        {passwordCriteria.hasSpecialChars ? <CheckCircleOutlined className="text-white text-xs" /> : <CloseCircleOutlined className="text-white text-xs" />}
                                                    </span>
                                                    <span className={`ml-1 text-xs ${passwordCriteria.hasSpecialChars ? 'text-green-600' : 'text-red-600'}`}>
                                                        Include special characters
                                                    </span>
                                                </li>
                                            </ul>
                                        </p>
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <AntButton // Use Ant Design Button
                                        type="dark"
                                        icon={<LoginOutlined />}
                                        loading={loading} // Set loading state

                                        onClick={SignupFunction} // Call the signup function
                                        className="w-full py-2 text-white bg-slate-900 hover:bg-black" // Adjust the button styles as needed
                                    >
                                        Sign up
                                    </AntButton>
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

export default Signup;
