import { useNavigate } from "react-router-dom";
import NotFHeading from "../Component/basic/notfheading";
import { Helmet } from "react-helmet";
import Logo from "../assets/brand/fa-internationals-logo.png";
// import Heading from "../components/heading";
// import Button from "../components/button";
// import { useContext } from "react";
// import { ThemeContext } from "../contexts/ThemeContext";



function Notfound({ innerText = "Page not found" }) {
    // const { theme } = useContext(ThemeContext);

    const navigate = useNavigate();


    const goBack = () => {
        navigate(-1)
    }

    return (
        // <div className={`${theme == 'light' ? "bg-white text-black" : "bg-slate-950 text-white"} py-24`}>
        <div className={`my-44 px-3`}>
            <Helmet>
                <meta name="description" content="FA Internationals is a full-service digital product and services agency dedicated to helping businesses thrive in the digital world." />
                <meta name="keywords" content="FA Internationals, software development, digital marketing, SEO services, website development, FA International" />
                <meta property="og:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta property="og:description" content="FA Internationals offers digital services like software development, SEO optimization, and digital marketing." />
                <meta property="og:image" content={Logo} />
                <meta name="twitter:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta name="twitter:description" content="FA Internationals offers digital services to help businesses excel." />
                <title>404 - Page Not Found | FA Internationals</title>
            </Helmet>
            <div className="text-center">
                <p className="text-base font-semibold ">404</p>
                <NotFHeading text={innerText} />
                <p className="mt-4 text-base leading-7 text-gray-600">
                    Sorry, we couldn{"'"}t find the page you{"'"}re looking for.
                </p>
                <div className="mt-4 flex items-center justify-center gap-x-3">
                    <button onClick={goBack}
                        type="button"
                        // className={`inline-flex items-center rounded-md border ${theme == 'light' ? "border-black text-black focus-visible:outline-black" : "border-white text-white focus-visible:outline-white"} px-3 py-2 text-sm font-semibold shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
                        className={`inline-flex items-center rounded-md border px-3 py-2 text-sm font-semibold shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={16}
                            height={16}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="mr-2"
                        >
                            <line x1={19} y1={12} x2={5} y2={12} />
                            <polyline points="12 19 5 12 12 5" />
                        </svg>
                        Go back
                    </button>
                </div>
            </div>
        </div>

    );
}

export default Notfound;