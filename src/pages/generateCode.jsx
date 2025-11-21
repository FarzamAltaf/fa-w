import { useContext, useEffect, useState } from 'react';
import { Input, Form, Row, Col, Typography, Card, Button, notification, Skeleton, Flex, Spin, Table, Tag } from 'antd';
import { CheckOutlined, CloseOutlined, DollarCircleOutlined, InfoCircleOutlined, TrophyOutlined, UsergroupAddOutlined } from '@ant-design/icons';
import Heading from "../Component/basic/heading";
import { UserContext } from '../context/userContext';
import { db } from '../utils/firebase';
import { doc, setDoc, getDoc, onSnapshot, where, collection, query } from 'firebase/firestore'; // Import getDoc from Firestore
import { NotificationContext } from '../context/notification';
import { Link } from 'react-router-dom';
import { ReferralContext } from '../context/referralContext';
import BasicButton from '../Component/basic/button';
import { Helmet } from 'react-helmet';
import Logo from "../assets/brand/fa-internationals-logo.png";

const { Text, Paragraph } = Typography;

const GenerateReferral = () => {
    const { user } = useContext(UserContext);
    const { referral } = useContext(ReferralContext);
    const [referralCode, setReferralCode] = useState('');
    const [loading, setLoading] = useState(true);
    const [Newloading, setNewLoading] = useState(true);
    const [Secloading, setSecLoading] = useState(true);
    const { addNotification } = useContext(NotificationContext);
    const [validations, setValidations] = useState({
        upperCase: false,
        lowerCase: false,
        number: false,
        minLength: false,
        specialChar: false,
    });

    useEffect(() => {
        if (referral.isAvailable) {
            setLoading(false);
            setSecLoading(false);
            setTimeout(() => {
                setNewLoading(false);
            }, 2000)
        } else if (referral.data === null && !referral.isAvailable) {
            setTimeout(() => {
                setLoading(false);
            }, 100)
            setTimeout(() => {
                setSecLoading(false);
            }, 3000)
        }
    }, [referral])


    const handleChange = (e) => {
        const value = e.target.value;
        setReferralCode(value);

        // Validation checks
        setValidations({
            upperCase: /[A-Z]/.test(value),
            lowerCase: /[a-z]/.test(value),
            number: /[0-9]/.test(value),
            minLength: value.length >= 6,
            specialChar: /[!@#$%^&*(),.?":{}|<>]/.test(value),
        });
    };



    const [dataArr, setDataArr] = useState([]);
    const userId = user.id;

    useEffect(() => {
        const fetchData = () => {
            if (!userId) return; // Check if userId is valid

            const q = query(collection(db, 'referralCodes'), where('userId', '==', userId));

            const unsubscribe = onSnapshot(q, (querySnapshot) => {
                const data = [];
                querySnapshot.forEach((doc) => {
                    data.push({ id: doc.id, ...doc.data() });
                });
                setDataArr(data); // Set data in state
            });

            return () => unsubscribe(); // Cleanup function
        };

        fetchData();
    }, [userId]);
    const [availedData, setAvailedData] = useState([]);
    useEffect(() => {
        if (!user.email || !referral.data?.referralCode) return; // Check if user email and referralCode are available

        const q = query(
            collection(db, 'referralAvailed'),
            where('referralEmail', '==', user.email),
            where('referralCode', '==', referral.data?.referralCode)
        );

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const availed = [];
            querySnapshot.forEach((doc) => {
                availed.push({ id: doc.id, ...doc.data() }); // Fetch each document's data
            });
            setAvailedData(availed); // Set data in state
            setLoading(false); // Set loading to false after data is fetched
        });


        return () => unsubscribe(); // Cleanup function to unsubscribe from listener
    }, [user.email, referral.data?.referralCode]);



    const availedColumns = [
        {
            title: 'Name',
            dataIndex: 'clientName',
            key: 'name',
        },
        {
            title: 'Email',
            dataIndex: 'clientEmail',
            key: 'email',
        },
        {
            title: 'Referral Status',
            dataIndex: 'status',
            render: (status) => {
                let color = '';

                switch (status) {
                    case 'pending':
                        color = 'gold';
                        break;
                    case 'approved':
                        color = 'green';
                        break;
                    case 'declined':
                        color = 'red';
                        break;
                    default:
                        color = 'default'; // agar status match na kare
                        break;
                }

                return <Tag color={color}>{status.toUpperCase()}</Tag>;
            },
        },
    ];


    const handleSubmit = async () => {
        try {
            const docRef = doc(db, 'referralCodes', user.id);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                notification.error({
                    message: 'Error!',
                    description: 'A referral code has already been generated by this account.',
                });
                return;
            }

            const referralData = {
                count: 0,
                earn: 10,
                email: user.email,
                points: 10,
                referralCode: referralCode,
                userId: user.id,
                username: user.username,
            };

            await setDoc(docRef, referralData);
            setReferralCode('');
            notification.success({
                message: 'Success!',
                description: 'Your referral code has been generated successfully.',
            });

            saveNotificationToLocalStorage({
                message: 'Success',
                description: `${user.username}, Your refferal code ${referralCode} has been generated successfully. Now Refer us to others and redeem your reward.`, // Corrected this line
                timestamp: new Date().toISOString(),
            });


            addNotification({
                message: `Referral code generated by ${user.username}`,
                description: `${user.username}, Your refferal code ${referralCode} has been generated successfully. Now Refer us to others and redeem your reward.`,
                timestamp: new Date().toISOString(),
            });

            window.location.reload();

        } catch (error) {
            console.error("Error submitting referral code:", error);
            // Show an error message to the user
            notification.error({
                message: 'Error!',
                description: 'There was an error generating your referral code. Please try again.',
            });
        }
    };

    const saveNotificationToLocalStorage = (notification) => {
        const notifications = JSON.parse(localStorage.getItem('notifications')) || [];
        notifications.push(notification);
        localStorage.setItem('notifications', JSON.stringify(notifications));
    };


    const isFormValid = Object.values(validations).every(Boolean);
    const successMessages = [
        { valid: validations.upperCase, message: "At least one uppercase letter" },
        { valid: validations.lowerCase, message: "At least one lowercase letter" },
        { valid: validations.number, message: "At least one number" },
        { valid: validations.minLength, message: "At least 6 characters" },
        { valid: validations.specialChar, message: "At least one special character" },
    ];

    return (
        <div className="my-24 lg:mx-8 mx-3 overflow-x-hidden">

            <Helmet>
                <meta name="description" content="FA Internationals is a full-service digital product and services agency dedicated to helping businesses thrive in the digital world." />
                <meta name="keywords" content="FA Internationals, software development, digital marketing, SEO services, website development, FA International" />
                <meta property="og:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta property="og:description" content="FA Internationals offers digital services like software development, SEO optimization, and digital marketing." />
                <meta property="og:image" content={Logo} />
                <meta name="twitter:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta name="twitter:description" content="FA Internationals offers digital services to help businesses excel." />
                <title>Generate Your Referral Code | FA Internationals</title>
            </Helmet>


            {loading ?
                <div className="overflow-y-hidden">
                    <Flex align="center" className='mx-auto -my-20 flex items-center justify-center h-screen' gap="middle">
                        <Spin size="large" />
                    </Flex>
                </div>
                : !referral.isAvailable ? (
                    Secloading ?
                        <>
                            <Skeleton active paragraph={{ rows: 1 }} />
                            <div className="mt-8 max-w-screen-lg mx-auto">
                                <Row gutter={[16, 16]} style={{ display: 'flex', alignItems: 'stretch' }}>
                                    {/* Guidelines Section */}
                                    <Col xs={24} lg={12} style={{ display: 'flex', flexDirection: 'column' }}>
                                        <Card className="p-4 rounded-lg bg-gray-50 shadow">
                                            <Skeleton active paragraph={{ rows: 8 }} />
                                        </Card>
                                    </Col>
                                    {/* Referral Code Input Section */}
                                    <Col xs={24} lg={12} style={{ display: 'flex', flexDirection: 'column' }}>
                                        <Card className="p-4 rounded-lg bg-gray-50 shadow">
                                            <Skeleton active paragraph={{ rows: 8 }} />
                                        </Card>
                                    </Col>
                                </Row>
                            </div>
                        </>
                        :
                        <>
                            <Heading text={"Generate your"} span={" unique "} textTwo={"referral code here."} classes={"text-4xl"} />
                            <div className="mt-8 max-w-screen-lg mx-auto">
                                <Row gutter={[16, 16]} style={{ display: 'flex', alignItems: 'stretch' }}>
                                    {/* Guidelines Section */}
                                    <Col xs={24} lg={12} style={{ display: 'flex', flexDirection: 'column' }}>
                                        <GuidelinesSection />
                                    </Col>
                                    {/* Referral Code Input Section */}
                                    <Col xs={24} lg={12} style={{ display: 'flex', flexDirection: 'column' }}>
                                        <Card className="p-0 rounded-lg shadow flex">
                                            <Form layout="vertical">
                                                <Row gutter={[16, 16]} align="middle">
                                                    <Col xs={24} lg={14}>
                                                        <Form.Item label="Generate Referral Code" className='font-outfit' required>
                                                            <Input
                                                                value={referralCode}
                                                                onChange={handleChange}
                                                                placeholder="Enter referral code"
                                                                size="large"
                                                                className="rounded-lg py-2  font-outfit"
                                                            />
                                                        </Form.Item>
                                                    </Col>
                                                    <Col xs={16} lg={10} className='mb-5 lg:mb-0' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {user.isLogin ?
                                                            <Button
                                                                size="large"
                                                                disabled={!isFormValid}
                                                                onClick={handleSubmit}
                                                                className={`w-full  font-outfit rounded-lg lg:mt-2 -mt-7 text-white ${!isFormValid
                                                                    ? 'bg-gray-400 cursor-not-allowed'
                                                                    : 'bg-customBlue hover:bg-teal-500 hover:text-customBlue'
                                                                    }`}
                                                            >
                                                                Unlock Your Rewards
                                                            </Button>
                                                            :
                                                            <Link to={"/auth"}>
                                                                <Button
                                                                    size="large"
                                                                    className={`w-full  font-outfit rounded-lg lg:mt-2 -mt-7bg-white text-black`}
                                                                >
                                                                    <svg className="me-0" xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" width="20">
                                                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                                                        <path d="M1 1h22v22H1z" fill="none" />
                                                                    </svg>
                                                                    Sign in to continue
                                                                </Button>
                                                            </Link>
                                                        }
                                                    </Col>
                                                </Row>

                                                {/* Validation Feedback */}
                                                <ValidationFeedback messages={successMessages} />
                                            </Form>
                                        </Card>
                                    </Col>
                                </Row>
                            </div>
                        </>
                ) : referral.isAvailable ? (
                    Newloading ? (
                        <span className='overflow-hidden overflow-x-hidden overflow-y-hidden'>
                            <Skeleton active paragraph={{ rows: 1 }} />
                            <div className='lg:overflow-x-hidden sm:overflow-x-scroll mx-2 overflow-y-hidden flex gap-8'>
                                <div className='shadow-inner outline-gray-50 outline-1 bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                    <h1 className='text-center font-outfit whitespace-nowrap'>Points</h1>
                                    <span className='flex'>
                                        <Skeleton.Input active className='my-2' />
                                    </span>
                                </div>
                                <div className='shadow-inner bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                    <h1 className='text-center font-outfit whitespace-nowrap'>Earnings Vault</h1>
                                    <span className='flex'>
                                        <Skeleton.Input active className='my-2' />
                                    </span>
                                </div>
                                <div className='shadow-inner bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                    <h1 className='text-center font-outfit whitespace-nowrap'>Referral Network</h1>
                                    <span className='flex'>
                                        <Skeleton.Input active className='my-2' />
                                    </span>
                                </div>
                            </div>
                            <div className='shadow-inner bg-slate-50 my-8 py-3 rounded-2xl px-8 w-10/12'>
                                <Skeleton active paragraph={{ rows: 1 }} />
                            </div>

                            <Table loading={<Skeleton active />} />
                        </span>
                    ) : (
                        <div>
                            {dataArr.map(item => (
                                <div key={item.id} className='lg:overflow-hidden'>
                                    <Heading text={"Invite your friends by sharing your email "} span={`${item.email}`} textThree={" & referral code "} br2={<br />} span2={`${item.referralCode}`} textTwo={" with them."} classes={"text-2xl"} />
                                    <div className='lg:overflow-x-hidden overflow-x-scroll mx-2 flex gap-8'>
                                        {item.points >= 50 ?
                                            <div className='shadow-inner outline-gray-50 outline-1 bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                                <h1 className='text-center font-outfit whitespace-nowrap'>Points</h1>
                                                <span className='flex'>
                                                    <TrophyOutlined className='text-4xl mt-2 me-3 text-customBlue' /> <Heading text={`${item.points}`} classes={"text-5xl"} />
                                                </span>
                                                <BasicButton text={"Redeem points"} color={"bg-customBlue px-3 mt-4 rounded-lg"} />
                                            </div>
                                            :
                                            <div className='shadow-inner outline-gray-50 outline-1 bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                                <h1 className='text-center font-outfit whitespace-nowrap'>Points</h1>
                                                <span className='flex'>
                                                    <TrophyOutlined className='text-4xl mt-2 me-3 text-customBlue' /> <Heading text={`${item.points}`} classes={"text-5xl"} />
                                                </span>
                                            </div>
                                        }
                                        {item.earn >= 50
                                            ?
                                            <div className='shadow-inner bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                                <h1 className='text-center font-outfit whitespace-nowrap'>Earnings Vault</h1>
                                                <span className='flex'>
                                                    <DollarCircleOutlined className='text-4xl mt-2 me-3 text-customBlue' /> <Heading text={`${item.earn}$`} classes={"text-5xl"} />
                                                </span>
                                                <BasicButton text={"Redeem cash"} color={"bg-customBlue px-3 mt-4 rounded-lg"} />
                                            </div>
                                            :
                                            <div className='shadow-inner bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                                <h1 className='text-center font-outfit whitespace-nowrap'>Earnings Vault</h1>
                                                <span className='flex'>
                                                    <DollarCircleOutlined className='text-4xl mt-2 me-3 text-customBlue' /> <Heading text={`${item.earn}$`} classes={"text-5xl"} />
                                                </span>
                                            </div>
                                        }
                                        <div className='shadow-inner bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                            <h1 className='text-center font-outfit whitespace-nowrap'>Referral Network</h1>
                                            <span className='flex'>
                                                <UsergroupAddOutlined className='text-4xl mt-2 me-3 text-customBlue' /> <Heading text={`${item.count}`} classes={"text-5xl"} />
                                            </span>
                                        </div>
                                    </div>
                                    <div className='shadow-inner bg-slate-50 my-8 py-3 rounded-2xl px-8 w-fit'>
                                        <span className='flex'>
                                            <InfoCircleOutlined className="mr-2 mt-2 text-customBlue" />
                                            <Heading text={"Once you accumulate more than 50 points, you'll receive a "} span={"30% discount"} textTwo={" on any service you're currently availing or plan to avail in the future."} />
                                        </span>
                                        <span className='flex'>
                                            <InfoCircleOutlined className="mr-2 mt-2 text-customBlue" />
                                            <Heading text={"If you've accumulated up to "} span={"$50"} textTwo={", you'll have the option to withdraw the amount."} />
                                        </span>
                                    </div>
                                    <Table
                                        className='overflow-x-scroll lg:overflow-hidden whitespace-nowrapfa'
                                        dataSource={availedData}
                                        columns={availedColumns}
                                        rowKey="id" // Ensure each row has a unique key
                                    />
                                </div>
                            ))}
                        </div>
                    )
                ) : (null)}
        </div >
    );
};

// Guidelines Section
const GuidelinesSection = () => (
    <div className="mt-0 max-w-screen-lg mx-auto">
        <Card className="p-4 rounded-lg bg-gray-50 shadow">
            <Typography.Title level={4} className="mb-5 font-outfit">
                Guidelines for Generating Referral Code
            </Typography.Title>
            <Paragraph className="flex items-center  font-outfit">
                <InfoCircleOutlined className="mr-2 text-customBlue" />
                Once a referral code is generated, it cannot be edited.
            </Paragraph>
            <Paragraph className="flex items-center  font-outfit">
                <InfoCircleOutlined className="mr-2 text-customBlue" />
                You can generate the referral code only once, and it cannot be deleted.
            </Paragraph>
            <Paragraph className="flex items-center  font-outfit">
                <InfoCircleOutlined className="mr-2 text-customBlue" />
                After generating the referral code, you will receive 10 free points.
            </Paragraph>
            <Paragraph className="flex items-center  font-outfit">
                <InfoCircleOutlined className="mr-2 text-customBlue" />
                For every referral who uses our service, you will get 15 points. After 5 referrals, you will get an additional 30 points.
            </Paragraph>
            <Paragraph className="flex items-center  font-outfit">
                <InfoCircleOutlined className="mr-2 text-customBlue" />
                Once you reach 50 points, you can get 30% off on your next purchase or redeem 50 dollars.
            </Paragraph>
        </Card>
    </div>
);

// Validation Feedback Component
const ValidationFeedback = ({ messages }) => (
    <Row gutter={[16, 16]}>
        {messages.map((msg, index) => (
            <Col span={24} key={index}>
                <ValidationItem isValid={msg.valid} text={msg.message} />
            </Col>
        ))}
        {messages.every(msg => msg.valid) && (
            <Col span={24}>
                <Text className="text-customBlue font-bold">You're almost there!</Text>
            </Col>
        )}
    </Row>
);

// Validation Item Component
const ValidationItem = ({ isValid, text }) => {
    return (
        <div className="flex items-center mb-2">
            {isValid ? (
                <CheckOutlined className="text-customBlue mr-2 font-outfit" />
            ) : (
                <CloseOutlined className="text-red-500 mr-2 font-outfit" />
            )}
            <Text className={isValid ? 'text-customBlue font-bold  font-outfit' : 'text-red-500  font-outfit'}>
                {text}
            </Text>
        </div>
    );
};

export default GenerateReferral;
