import { useEffect, useRef, useState } from "react";
import { DoubleRightOutlined, FileSearchOutlined } from "@ant-design/icons"; // Example for Ant Design icons
import { RiComputerFill } from "react-icons/ri"; // Example for React Icons
import { db } from "../utils/firebase"; // Import Firestore
import { collection, getDocs } from "firebase/firestore"; // Import Firestore methods
import { Skeleton } from "antd"; // Import Ant Design Skeleton
import "../App.css";
import GridItem from "../Component/Design/Griditems";
import Heading from "../Component/basic/heading";
import { Helmet } from "react-helmet";
import Logo from "../assets/brand/fa-internationals-logo.png";

// Helper function to map string to icon components
const getIconFromString = (iconString) => {
    const icons = {
        "<FileSearchOutlined />": <FileSearchOutlined />,
        "<RiComputerFill />": <RiComputerFill />,
        // Add more mappings if needed
    };
    return icons[iconString] || null;
};

function Service() {
    const [serviceData, setServiceData] = useState([]);
    const [selected, setSelected] = useState(0);
    const [isLoading, setIsLoading] = useState(true); // isLoading state to manage loading
    const scrollContainerRef = useRef(null);

    // Fetching services from Firestore
    useEffect(() => {
        const fetchData = async () => {
            const querySnapshot = await getDocs(collection(db, "services"));
            const services = querySnapshot.docs.map((doc) => ({
                id: doc.id, // Getting the document ID
                ...doc.data(), // Getting the document data
            }));
            setServiceData(services);
            setIsLoading(false); // Set loading to false when data is fetched
        };

        fetchData();
    }, []);

    const handleClick = (key) => {
        setSelected(key);
    };

    useEffect(() => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollLeft = 0; // Ensure scrolling starts from the left
        }
    }, []);

    return (
        <div className="serviceSection bg-black py-12 ">

            <Helmet>
                <meta name="description" content="FA Internationals is a full-service digital product and services agency dedicated to helping businesses thrive in the digital world." />
                <meta name="keywords" content="FA Internationals, software development, digital marketing, SEO services, website development, FA International" />
                <meta property="og:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta property="og:description" content="FA Internationals offers digital services like software development, SEO optimization, and digital marketing." />
                <meta property="og:image" content={Logo} />
                <meta name="twitter:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta name="twitter:description" content="FA Internationals offers digital services to help businesses excel." />
                <title>Services | FA Internationals</title>
            </Helmet>

            <div className="text text-left px-8 m w-full mt-12">
                <Heading text={"Expert Services"} size={"text-5xl text-white"} />
                <Heading text={" For"} span={" Every Business"} textTwo={" Challenge."} size={"text-5xl text-white"} />
            </div>
            <div className="lg:overflow-hidden overflow-scroll px-4  my-16">

                <h1 className="text-white my-12 text-center text-xl lg:hidden md:hidden">Scroll <DoubleRightOutlined /></h1>

                <div className={`lg:h-screen flex items-center justify-center lg:overflow-hidden overflow-x-scroll lg:ps-0 ${isLoading ? "ps-80" : "ps-96"}`}>
                    {isLoading ? (
                        <div className="flex justify-center items-center h-screen lg:ms-0 ms-44"> {/* Full height and width for centering */}
                            <div className="flex flex-row items-center"> {/* Center items vertically */}
                                <div className={`h-96 mx-auto
            overflow-hidden sm:w-[500px] w-[333px]
            rounded-3xl border border-neutral-950 
            flex flex-col items-center justify-center 
            bg-neutral-800 
            p-4 transition-all duration-[1000ms] ease-in-out`}>
                                    <Skeleton active paragraph={{ rows: 4 }} className="custom-skeleton" style={{ alignItems: "center", marginTop: 20, justifyContent: "center", margin: "auto" }} />
                                </div>
                                <div className="flex"> {/* Flexbox to align multiple skeletons horizontally */}
                                    {[...Array(5)].map((_, index) => ( // Loop to create multiple skeletons
                                        <div key={index} className={`h-96
                    overflow-hidden sm:w-[70px] w-[100px]
                    rounded-3xl border border-neutral-950 
                    flex flex-col items-center justify-center 
                    bg-neutral-800 
                    p-4 transition-all duration-[1000ms] ease-in-out`}>
                                            <Skeleton active paragraph={{ rows: 4 }} className="custom-skeleton" style={{ alignItems: "center", marginTop: 20, justifyContent: "center", margin: "auto" }} />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>


                    ) : (
                        serviceData.map((card, key) => {
                            const IconComponent = getIconFromString(card.icon);
                            return (
                                <div key={key} className={`${key === selected ? "w-[500px]" : "w-20"}
                        h-96 cursor-pointer transition-all ease-in-out duration-[3000ms]`}
                                    onClick={() => handleClick(key)}>
                                    <GridItem card={{ ...card, icon: IconComponent }} selected={selected} index={key} />
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div >
    );
}

export default Service;
