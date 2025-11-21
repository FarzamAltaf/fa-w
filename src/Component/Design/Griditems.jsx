import { useState, useEffect } from "react";
import { Form, Input, InputNumber, Modal, notification } from 'antd';
import { useContext } from "react";
import { UserContext } from "../../context/userContext";
import { Link } from "react-router-dom";
import { getFirestore, collection, addDoc } from "firebase/firestore";
import { NotificationContext } from "../../context/notification";

const GridItem = ({ card, selected, index }) => {
    const { user } = useContext(UserContext);
    const [showParagraph, setShowParagraph] = useState(false);
    const [showPrice, setShowPrice] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const { addNotification } = useContext(NotificationContext);

    useEffect(() => {
        if (selected === index) {
            const paragraphTimeout = setTimeout(() => {
                setShowParagraph(true);
            }, 1500);
            const priceTimeout = setTimeout(() => {
                setShowPrice(true);
            }, 1500);

            return () => {
                clearTimeout(paragraphTimeout);
                clearTimeout(priceTimeout);
            };
        } else {
            setShowParagraph(false);
            setShowPrice(false);
        }
    }, [selected, index]);

    const [open, setOpen] = useState(false);

    const showModal = () => {
        setOpen(true);
    };

    const handleSubmit = async (values) => {
        try {
            const db = getFirestore();
            const docRef = await addDoc(collection(db, "serviceRequests"), {
                clientName: values.clientName,
                clientEmail: values.clientEmail,
                clientContact: values.clientContact,
                serviceName: values.serviceName,
                userId: user.id,
            });
            // console.log("Document written with ID: ", docRef.id);


            // Success notification
            notification.success({
                message: 'Success',
                description: `${values.clientName}, Your request for ${values.serviceName} has been submitted successfully. You will get an email from us to ${values.clientEmail}`,
            });

            // Save notification to local storage
            // Save notification to local storage
            saveNotificationToLocalStorage({
                message: 'Success',
                description: `${values.clientName}, Your request for ${values.serviceName} has been submitted successfully. You will get an email from us to ${values.clientEmail}`, // Corrected this line
                timestamp: new Date().toISOString(),
            });


            addNotification({
                message: `Service Request Submitted for ${values.serviceName}`,
                description: `${values.clientName}, Your request for ${values.serviceName} has been submitted successfully. You will get an email from us to ${values.clientEmail}`,
                timestamp: new Date().toISOString(),
            });
            // Form.resetFields()
            setOpen(false);
        } catch (error) {
            console.error("Error adding document: ", error);
            notification.error({
                message: 'Error',
                description: 'Failed to submit the service request.',
            });
        }
    };

    const saveNotificationToLocalStorage = (notification) => {
        const notifications = JSON.parse(localStorage.getItem('notifications')) || [];
        notifications.push(notification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
    };

    const handleCancel = () => {
        setOpen(false);
    };

    useEffect(() => {
        if (submitted) {
            setSubmitted(false);
        }
    }, [submitted]);

    return (
        <div className="h-full relative flex items-center justify-center">
            <div className={`h-full 
                ${selected === index ? "max-w-[500px] w-full" : "w-20"} 
                overflow-hidden 
                rounded-3xl border border-neutral-900 
                flex flex-col items-center justify-center 
                bg-gradient-to-r from-black to-neutral-900 
                p-4 transition-all duration-[1000ms] ease-in-out`}>

                {showPrice && (
                    <span className="rounded-full block mb-8 font-bold p-2 bg-white opacity-100 text-sm absolute top-5 left-7 text-neutral-700 brightness-50 mt-4 text-center transition-opacity duration-1000 ease-in-out transform">
                        $ {card.servicePrice} only
                    </span>
                )}

                <h1 className={`text-white 
                    ${selected === index ? "text-neutral-500 rotate-0 lg:text-[3rem]" : "ps-5 rotate-90 text-[1.3rem]"} 
                    text-[2rem] font-bold whitespace-nowrap text-center transition-all duration-[1000ms] ease-in-out`}>
                    {card.serviceName}
                </h1>

                {selected === index && (
                    <div className={`mt-4 text-center text-white transition-opacity duration-1000 ease-in-out transform ${showParagraph ? "opacity-100 translate-y-0 text-justify px-6" : "opacity-0 translate-y-4"}`}>
                        <p className="text-neutral-400">{card.serviceDescription}</p>
                        <div className="flex flex-1 gap-6 items-center justify-center my-5">
                            {user.isLogin ? (
                                <>
                                    <button onClick={showModal} className="outline outline-1 outline-white text-white bg-transparent px-4 py-2 rounded-lg hover:bg-white hover:text-black transition-colors duration-300 whitespace-nowrap min-w-[120px]">
                                        Avail now
                                    </button>
                                    <Link to={`/avail`}>
                                        <button className="whitespace-nowrap bg-neutral-600 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg transition-colors duration-300 min-w-[120px] shadow-md hover:shadow-lg">
                                            Use referral code
                                        </button>
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link to={"/auth"}>
                                        <button className="flex outline outline-1 outline-white text-white bg-transparent px-4 py-2 rounded-lg hover:bg-white hover:text-black transition-colors duration-300 whitespace-nowrap min-w-[120px]">
                                            <svg className="me-2" xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" width="20">
                                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                                <path d="M1 1h22v22H1z" fill="none" />
                                            </svg>
                                            Sign in to avail
                                        </button>
                                    </Link>
                                    <Link to={"/auth"}>
                                        <button className="whitespace-nowrap bg-neutral-600 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg transition-colors duration-300 min-w-[120px] shadow-md hover:shadow-lg">
                                            Use referral code
                                        </button>
                                    </Link>
                                </>
                            )}
                            <Modal
                                title="Service Request Form"
                                open={open}
                                onCancel={handleCancel}
                                footer={null} // Footer remove kar diya hai, submit Form se ho ga
                            >
                                <Form
                                    layout="vertical"
                                    initialValues={{
                                        serviceName: card.serviceName,
                                        clientName: user.username,
                                        clientEmail: user.email
                                    }}
                                    onFinish={handleSubmit}
                                >
                                    <Form.Item
                                        name="clientName"
                                        label="Enter your name"
                                        rules={[{ required: true, message: 'User name is required.' }]}
                                    >
                                        <Input />
                                    </Form.Item>

                                    <Form.Item
                                        name="clientEmail"
                                        label="Enter your email address"
                                        rules={[{ required: true, message: 'Email address is required.' }]}
                                    >
                                        <Input />
                                    </Form.Item>

                                    <Form.Item
                                        name="clientContact"
                                        label="Enter your contact number"
                                        rules={[{ required: true, message: 'Contact number is required.' }]}
                                    >
                                        <InputNumber min={0} style={{ width: '100%' }} />
                                    </Form.Item>

                                    <Form.Item
                                        name="serviceName"
                                        label="Service name"
                                        rules={[{ required: true, message: 'Service name is required.' }]}
                                    >
                                        <Input />
                                    </Form.Item>

                                    <Form.Item>
                                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg w-full" type="submit">
                                            Submit
                                            {/* <UseLocalStorageNotifications reloader={true} /> */}
                                        </button>
                                    </Form.Item>
                                </Form>
                            </Modal>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default GridItem;
