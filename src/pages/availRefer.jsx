import { useContext, useEffect, useState } from 'react';
import { Form, Input, Select, Button, message } from 'antd';
import Heading from '../Component/basic/heading';
import { UserContext } from '../context/userContext';
import { db } from '../utils/firebase';
import { collection, query, where, getDocs, addDoc, onSnapshot, updateDoc, increment } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { NotificationContext } from '../context/notification';
import { Helmet } from 'react-helmet';
import Logo from "../assets/brand/fa-internationals-logo.png";

const { Option } = Select;

const AvailReferral = () => {
    const { user } = useContext(UserContext);
    const [services, setServices] = useState([]);
    const [form] = Form.useForm();
    const { addNotification } = useContext(NotificationContext);
    const [hasAvailed, setHasAvailed] = useState(false); // New state to track if user has availed

    const onFinish = async (values) => {
        const { referralCode, referralEmail, contactNumber, name, serviceName } = values;

        const referralQuery = query(
            collection(db, 'referralCodes'),
            where('referralCode', '==', referralCode),
            where('email', '==', referralEmail)
        );

        const referralSnapshot = await getDocs(referralQuery);
        if (referralSnapshot.empty) {
            message.error('Invalid referral code or email!');
            return;
        }

        const referralDoc = referralSnapshot.docs[0];
        const referralDocRef = referralDoc.ref;

        await updateDoc(referralDocRef, {
            count: increment(1),
        });

        await addDoc(collection(db, 'serviceRequests'), {
            clientContact: contactNumber,
            clientEmail: user.email,
            clientName: name,
            serviceName: serviceName,
            userId: user.id
        });

        await addDoc(collection(db, 'referralAvailed'), {
            clientContact: contactNumber,
            clientEmail: user.email,
            clientName: name,
            userId: user.id,
            referralEmail: referralEmail,
            referralCode: referralCode,
            status: "pending",
        });

        form.resetFields();
        message.success('Your request has been submitted successfully!');

        addNotification({
            message: `${user.username}, You availed referral code.`,
            description: `${user.username}, you'll get 10% off on all services for first time only`,
            timestamp: new Date().toISOString(),
        });

        window.location.reload();
    };

    useEffect(() => {
        const servicesCollection = collection(db, 'services');
        const unsubscribe = onSnapshot(servicesCollection, snapshot => {
            const servicesList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));
            setServices(servicesList);
        }, error => {
            console.error("Error fetching services: ", error);
        });

        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const fetchReferralStatus = async () => {
            if (user.id) { // Check if userId is defined
                const referralRef = collection(db, 'referralAvailed');
                const q = query(referralRef, where('userId', '==', user.id));

                const unsubscribe = onSnapshot(q, (snapshot) => {
                    if (!snapshot.empty) {
                        setHasAvailed(true);
                    }
                });

                return () => unsubscribe();
            } else {
                console.error("User ID is undefined.");
            }
        };

        fetchReferralStatus();
    }, [user]);

    return (
        <div className={`flex ${!hasAvailed && "my-24"} justify-center items-center min-h-screen`}>
            <Helmet>
                <meta name="description" content="FA Internationals is a full-service digital product and services agency dedicated to helping businesses thrive in the digital world." />
                <meta name="keywords" content="FA Internationals, software development, digital marketing, SEO services, website development, FA International" />
                <meta property="og:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta property="og:description" content="FA Internationals offers digital services like software development, SEO optimization, and digital marketing." />
                <meta property="og:image" content={Logo} />
                <meta name="twitter:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta name="twitter:description" content="FA Internationals offers digital services to help businesses excel." />
                <title>Enter Referral Code for Discount | FA Internationals</title>
            </Helmet>
            <div className="w-full max-w-lg p-6 bg-white rounded-lg shadow-md">
                <Heading text={"Get 10% Off with Your Referral Code!"} classes={"mb-4 text-xl"} />
                {hasAvailed ? (
                    <p>{user.username}, you availed referral code, you will get 10% off on all offers for the first time!</p> // Message when user has availed
                ) : (
                    <Form
                        onFinish={onFinish}
                        form={form}
                        layout="vertical"
                        initialValues={{ name: user.username, email: user.email }}
                    >
                        <Form.Item
                            label="Enter your name"
                            name="name"
                            rules={[{ required: true, message: 'Please enter your name!' }]}
                        >
                            <Input placeholder="Enter your name" defaultValue={user.username} />
                        </Form.Item>

                        <Form.Item
                            label="Enter your email"
                            name="email"
                            rules={[{ required: true, message: 'Please enter your email!' }, { type: 'email', message: 'Please enter a valid email!' }]}
                        >
                            <Input placeholder="Enter your email" defaultValue={user.email} />
                        </Form.Item>

                        <Form.Item
                            label="Enter your contact number"
                            name="contactNumber"
                            rules={[{ required: true, message: 'Please enter your contact number!' }]}
                        >
                            <Input placeholder="Enter your contact number" />
                        </Form.Item>

                        <Form.Item
                            label="Select service name"
                            name="serviceName"
                            rules={[{ required: true, message: 'Please select a service!' }]}
                        >
                            <Select placeholder="Select a service">
                                {services.map(service => (
                                    <Option key={service.id} value={service.serviceName}>
                                        {service.serviceName}
                                    </Option>
                                ))}
                            </Select>
                        </Form.Item>

                        <Form.Item
                            label="Enter referral email"
                            name="referralEmail"
                            rules={[{ required: true, message: 'Please enter a referral email!' }, { type: 'email', message: 'Please enter a valid email!' }]}
                        >
                            <Input placeholder="Enter referral email" />
                        </Form.Item>

                        <Form.Item
                            label="Enter referral code"
                            name="referralCode"
                            rules={[{ required: true, message: 'Please enter a referral code!' }]}
                        >
                            <Input placeholder="Enter referral code" />
                        </Form.Item>
                        {user.isLogin ? (
                            <Form.Item>
                                <Button type="primary" htmlType="submit" className="w-full my-3">
                                    Submit
                                </Button>
                            </Form.Item>
                        ) : (
                            <Link to={"/auth"}>
                                <Button className="bg-customBlue w-full my-3">
                                    <svg className="me-2" xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" width="20">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                        <path d="M1 1h22v22H1z" fill="none" />
                                    </svg>
                                    Sign in to avail your referral code
                                </Button>
                            </Link>
                        )}
                    </Form>
                )}
            </div>
        </div>
    );
};

export default AvailReferral;
