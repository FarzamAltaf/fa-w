import { useState, useEffect, useContext } from 'react';
import {
    HomeOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    MenuOutlined,
    LoginOutlined,
    AppstoreAddOutlined,
    UserOutlined,
    AppstoreOutlined,
    QrcodeOutlined,
    BulbOutlined,
    UsergroupAddOutlined,
    UserSwitchOutlined,
} from '@ant-design/icons';
import { Layout, Menu, Button, Drawer, Popover, Badge, Modal, List, message } from 'antd';
import '../../App.css';
import { Link, useLocation } from 'react-router-dom';
import Routing from '../../Routes/Routes';
import logo from '../../assets/logo.png';
import ScrollToTop from '../compulsory/scrolltotop';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faThreads } from '@fortawesome/free-brands-svg-icons';
const { Header, Content, Footer, Sider } = Layout;
import "../../App.css"
import { UserContext } from '../../context/userContext';
import BasicButton from '../basic/button';
import { db } from '../../utils/firebase';
import { collection, doc, documentId, getDocs, query, setDoc, where } from 'firebase/firestore';
import { NotificationContext } from '../../context/notification';
import { applyActionCode, getAuth } from 'firebase/auth';


const siderStyle = {
    overflow: 'auto',
    height: '100vh',
    position: 'fixed',
    insetInlineStart: 0,
    top: 0,
    bottom: 0,
    scrollbarWidth: 'thin',
    scrollbarColor: 'unset',
    zIndex: 2,
    boxShadow: '1px 0px 5px rgba(0, 0, 0, 0.1)',
};

const SideBar = () => {
    const { user } = useContext(UserContext);
    const [isMobile, setIsMobile] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [selectedKey, setSelectedKey] = useState(localStorage.getItem('selectedKey') || '1');
    const location = useLocation(); // Get current location
    const [data, setData] = useState([]);
    const [collapsed, setCollapsed] = useState(true);
    const { notifications } = useContext(NotificationContext);
    const [visible, setVisible] = useState(false);

    const showModal = () => {
        setVisible(true);
    };

    const handleCancel = () => {
        setVisible(false);
    };


    useEffect(() => {
        if (user.userType === "admin") {
            setCollapsed(false);
        } else {
            if (isMobile) {
                setCollapsed(true);
            } else {
                setCollapsed(false);
            }
        }
    }, [user.userType, isMobile]);


    const auth = getAuth();

    useEffect(() => {
        const verifyEmail = async () => {
            const queryParams = new URLSearchParams(window.location.search);
            const oobCode = queryParams.get("oobCode");

            if (oobCode) {
                try {
                    await applyActionCode(auth, oobCode);
                    const pendingUserData = JSON.parse(localStorage.getItem("pendingUserData"));

                    if (pendingUserData) {
                        await setDoc(doc(db, "users", auth.currentUser.uid), {
                            id: auth.currentUser.uid,
                            username: pendingUserData.username,
                            email: pendingUserData.email,
                            userType: "user",
                            photoUrl: "https://www.uniquemedical.com.au/wp-content/uploads/2024/03/Default_pfp.svg.png",
                            password: pendingUserData.password,
                        });

                        localStorage.removeItem("pendingUserData");

                        message.success("Your account has been verified and saved!");
                    }
                } catch (error) {
                    console.error("Error verifying email:", error);
                }
            }

            const q = query(collection(db, "users"), where("id", "==", user.id));
            const querySnapshot = await getDocs(q);

            const userDataArray = [];
            querySnapshot.forEach((doc) => {
                userDataArray.push({ id: doc.id, ...doc.data() }); // Add user ID and data to the array
            });

            if (userDataArray.length > 0) {
                localStorage.setItem("userData", JSON.stringify(userDataArray));
            }
            setData(userDataArray);
        };

        verifyEmail();
    }, [auth, user]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const storedData = JSON.parse(localStorage.getItem("userData"));
                const ids = storedData.map(item => item.id);

                if (ids.length > 0) {
                    const q = query(collection(db, "users"), where(documentId(), "in", ids));
                    const querySnapshot = await getDocs(q);
                    const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                    setData(items);
                }
            }
            catch (error) {
                console.error("Error fetching data: ", error);
            }
        }
        fetchData();
    }, [])

    const getKeyFromPath = (path) => {
        switch (path) {
            case '/':
                return '1';
            case '/service':
                return '2';
            case `/generatecode`:
                return '3';
            case `/admin/${uid}/user`:
                return '21';
            case `/admin/${uid}/addservice`:
                return '22';
            case `/admin/${uid}/showservice`:
                return '23';
            case `/admin/${uid}/showorder`:
                return '24';
            case `/admin/${uid}/showrefers`:
                return '25';
            case `/admin/${uid}/showavails`:
                return '26';
            default:
                return '1'; // Ensure default return
        }
    };

    useEffect(() => {
        const currentPath = location.pathname;
        const storedKey = localStorage.getItem('selectedKey');

        // Ensure we wait for the correct page and data to load before updating the selected key
        if (currentPath.includes('/admin') && !user.id) {
            // If we are in an admin route but the uid isn't ready, don't set the key yet
            return;
        }

        // Now we check if data or uid is ready for correct routes
        if ((data.length > 0 && currentPath.includes('/admin')) || currentPath.includes(user.id)) {
            const currentKey = getKeyFromPath(currentPath);

            // Check if the key needs updating
            if (storedKey !== currentKey) {
                setSelectedKey(currentKey);
                localStorage.setItem('selectedKey', currentKey);
            }
        } else {
            // For non-admin routes, handle key storage normally
            const currentKey = getKeyFromPath(currentPath);
            if (storedKey !== currentKey) {
                setSelectedKey(currentKey);
                localStorage.setItem('selectedKey', currentKey);
            }
        }
    }, [location.pathname, data, user.id]);


    useEffect(() => {
        const handleResize = () => {
            const isMobileScreen = window.innerWidth <= 768;
            setIsMobile(isMobileScreen);
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleMenuClick = (e) => {
        setSelectedKey(e.key); // Update selected key when menu item is clicked
        localStorage.setItem('selectedKey', e.key); // Store selected key in localStorage
    };

    const collapsedWidthValue = 60;
    const expandedWidthValue = isMobile ? 240 : 240;

    const uid = user.id;


    return (


        <Layout hasSider className='bg-customBlue font-outfit'>
            <Header
                style={{
                    position: 'fixed',
                    zIndex: 3,
                    width: '100%',
                    padding: isMobile ? '10px' : '15px 1%',
                    background: 'rgba(0, 0, 0, 0.352)',
                    backdropFilter: 'blur(9px)',
                }}
            >
                <div className="flex justify-between items-center font-outfit">
                    {isMobile && (
                        <div className="flex justify-between items-center w-full">

                            <Button
                                className="bg-white"
                                type="dark"
                                onClick={() => setCollapsed(!collapsed)}
                            >
                                {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            </Button>

                            <Link to="/home" className="flex title-font font-medium items-center text-gray-900 mx-auto">
                                <img src={logo} alt="Your Logo" className='h-6 -ml-2' />
                            </Link>
                        </div>
                    )}

                    {!isMobile && (
                        <>
                            <Link to="/home" className="flex title-font font-medium items-center text-gray-900">
                                <img src={logo} alt="Your Logo" className='h-6 mx-6' />
                            </Link>
                            <Button
                                className="bg-white"
                                type="dark"
                                onClick={() => setCollapsed(!collapsed)}
                                style={{ marginLeft: '20px' }}
                            >
                                {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            </Button>
                        </>
                    )}

                    {isMobile && (
                        <Badge count={notifications.length}>
                            <Button
                                className="transparent-button"
                                type="primary"
                                onClick={() => setMobileMenuOpen(true)}
                                icon={<MenuOutlined />}
                                style={{ marginLeft: 'auto' }}
                            />
                        </Badge>
                    )}

                    {!isMobile && (
                        <nav className="flex flex-wrap items-center text-base justify-end ml-auto font-outfit">
                            {user.isLogin ? (


                                <span className='flex items-center space-x-2'>
                                    <span>
                                        <a href='https://instagram.com/fa_internationals' target='_blank' className="navLinks mr-2 px-[9px] py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-instagram"></i></a>
                                        <a href='https://www.threads.net/@fa_internationals' target='_blank' className="navLinks mr-2 px-[9px] py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-threads"></i></a>
                                        <a href='https://www.facebook.com/profile.php?id=100064125605232' target='_blank' className="navLinks mr-2 px-[11px] py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-facebook-f"></i></a>
                                        <a href='https://www.linkedin.com/company/fa-internationals/' target='_blank' className="navLinks mr-2 px-[9px] py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-linkedin-in"></i></a>
                                        <a href='https://x.com/faInternationaI' target='_blank' className="navLinks mr-2 px-2 py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-x-twitter"></i></a>
                                    </span>
                                    {data.map(item => (
                                        <Popover
                                            key={item.id}
                                            content={
                                                <div className='flex flex-col p-2 items-center justify-center text-center'>
                                                    <span>
                                                        <img
                                                            src={item.photoUrl ? item.photoUrl : "https://www.uniquemedical.com.au/wp-content/uploads/2024/03/Default_pfp.svg.png"}
                                                            className="h-16 w-16 rounded-full"
                                                            alt="Profile"
                                                        />
                                                    </span>
                                                    <div className='mt-4 items-start text-start font-outfit'>
                                                        <p>Name: <b>{item.username}</b></p>
                                                        <p>Email: <b>{item.email}</b></p>
                                                        <p>Role: <b>{item.userType.charAt(0).toUpperCase() + item.userType.slice(1)}</b></p>
                                                        <span className='mt-5 mx-2'>
                                                            <Badge count={notifications.length}>
                                                                <BasicButton
                                                                    color={"bg-yellow-500 text-sm px-2 font-outfit"}
                                                                    onclick={showModal}
                                                                    text={"Notifications"}
                                                                />
                                                            </Badge>
                                                        </span>

                                                        <Modal
                                                            title="Notifications"
                                                            open={visible} // Make sure this prop is correctly set
                                                            onCancel={handleCancel} // Ensure this is working
                                                            footer={null}
                                                            className='font-outfit'
                                                        >
                                                            <List
                                                                dataSource={notifications}
                                                                className='font-outfit'
                                                                renderItem={item => (
                                                                    <List.Item key={item.id} className='font-outfit'>
                                                                        <List.Item.Meta
                                                                            className='font-outfits'
                                                                            title={item.message}
                                                                            description={item.description}
                                                                        />
                                                                    </List.Item>
                                                                )}
                                                            />
                                                            <Button onClick={handleCancel}>Close</Button>
                                                        </Modal>
                                                        <BasicButton color={"bg-blue-400 text-sm px-2 mt-3 mx-2 border-blue-400 border-[0.5px] shadow"} text={"Settings"} />
                                                    </div>
                                                </div>
                                            }
                                        >
                                            <span className='px-2'>
                                                <Badge count={notifications.length}>
                                                    <img
                                                        src={item.photoUrl ? item.photoUrl : "https://www.uniquemedical.com.au/wp-content/uploads/2024/03/Default_pfp.svg.png"}
                                                        className='h-8 w-8 bg-white rounded-full'
                                                        alt="Logo"
                                                    />
                                                </Badge>
                                            </span>
                                        </Popover>
                                    ))}

                                </span>
                            ) : (
                                <span className='flex items-center space-x-2'>
                                    <span>
                                        <a href='https://instagram.com/fa_internationals' target='_blank' className="navLinks mr-2 px-[9px] py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-instagram"></i></a>
                                        <a href='https://www.threads.net/@fa_internationals' target='_blank' className="navLinks mr-2 px-[9px] py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-threads"></i></a>
                                        <a href='https://www.facebook.com/profile.php?id=100064125605232' target='_blank' className="navLinks mr-2 px-[11px] py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-facebook-f"></i></a>
                                        <a href='https://www.linkedin.com/company/fa-internationals/' target='_blank' className="navLinks mr-2 px-[9px] py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-linkedin-in"></i></a>
                                        <a href='https://x.com/faInternationaI' target='_blank' className="navLinks mr-2 px-2 py-1 rounded-full  text-white hover:text-white"><i className="fa-brands fa-x-twitter"></i></a>
                                    </span>
                                    <Link to={"/auth"}>
                                        <BasicButton extra1={<LoginOutlined className='pe-2' />} text={"Sign in"} color={"bg-customBlue px-3 py-1 me-4 text-sm"} />
                                    </Link>
                                </span>
                            )}
                        </nav>
                    )}
                </div>
            </Header>

            <Drawer
                title="Menu"
                placement="right"
                closable
                onClose={() => setMobileMenuOpen(false)}
                open={mobileMenuOpen}
            >
                {user.isLogin ? (
                    data.map(item => (
                        <div key={item.id} className='mb-12 shadow-inner p-5 rounded-3xl flex flex-col items-center justify-center text-center'>
                            <span>
                                <img
                                    src={item.photoUrl ? item.photoUrl : "https://www.uniquemedical.com.au/wp-content/uploads/2024/03/Default_pfp.svg.png"}
                                    className="h-16 w-16 rounded-full"
                                    alt="Profile"
                                />
                            </span>
                            <div className='mt-4 items-start text-start font-outfit'>
                                <p>Name: <b>{item.username}</b></p>
                                <p>Email: <b>{item.email}</b></p>
                                <p>Role: <b>{item.userType.charAt(0).toUpperCase() + item.userType.slice(1)}</b></p>
                                <span className='mt-5 mx-2 font-outfit'>
                                    <Badge count={notifications.length}>
                                        <BasicButton color={"bg-yellow-500 text-sm px-2 font-outfit"} onclick={showModal} text={"Notifications"} />
                                    </Badge>
                                    <Modal
                                        title="Notifications"
                                        open={visible} // Make sure this prop is correctly set
                                        onCancel={handleCancel} // Ensure this is working
                                        footer={null}
                                        className='font-outfit'
                                    >
                                        <List className='font-outfit'
                                            dataSource={notifications}
                                            renderItem={item => (
                                                <List.Item key={item.id} className='font-outfit'>
                                                    <List.Item.Meta
                                                        title={item.message}
                                                        description={item.description}
                                                    />
                                                </List.Item>
                                            )}
                                        />
                                        <Button onClick={handleCancel}>Close</Button>
                                    </Modal>
                                </span>
                                <BasicButton color={"bg-blue-400 text-sm px-2 mt-3 mx-2 border-blue-400 border-[0.5px] shadow"} text={"Settings"} />
                            </div>
                        </div>
                    ))
                ) : (
                    <div className='my-6'>
                        <div className='w-full mb-4'>
                            <Link to={"/auth"}>
                                <BasicButton extra1={
                                    <svg className="me-2" xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 0 24 24" width="20">
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                        <path d="M1 1h22v22H1z" fill="none" />
                                    </svg>
                                } textColor={"text-black"} color={"font-bold font-outfit shadow-lg rounded px-4 py-1"} text={"Continue with Google"} />
                            </Link>
                        </div>

                        {/* <div className='w-full'>
                            <Link to={"/auth/signin"}>
                                <BasicButton extra1={
                                    <svg className='me-2' width="24" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M2 3h20a1 1 0 011 1v16a1 1 0 01-1 1H2a1 1 0 01-1-1V4a1 1 0 011-1z" fill="#E0E0E0" stroke="#333" stroke-width="1" />
                                        <path d="M22 4l-10 7L2 4" stroke="#333" stroke-width="1" />
                                    </svg>
                                } textColor={"text-black"} color={"font-bold font-outfit shadow-lg rounded px-4 py-1"} text={"Continue with email"} />
                            </Link>
                        </div> */}
                    </div>

                )}
                <nav className="flex flex-col text-center mx-auto items-start font-outfit">
                    <a href='https://www.facebook.com/profile.php?id=100064125605232' target='_blank' className="py-2 text-black hover:text-gray-600"><i className="devicon-facebook-plain me-2"></i>Facebook</a>
                    <a href='https://instagram.com/fa_internationals' target='_blank' className="py-2 text-black hover:text-gray-600"><i className="fa-brands fa-instagram me-2"></i>Instagram</a>
                    <a href='https://www.threads.net/@fa_internationals' target='_blank' className="py-2 text-black hover:text-gray-600"><FontAwesomeIcon icon={faThreads} className='me-2' />Threads</a>
                    <a href='https://www.linkedin.com/company/fa-internationals/' target='_blank' className="py-2 text-black hover:text-gray-600"><i className="devicon-linkedin-plain me-2"></i>Linkedin</a>
                    <a href='https://x.com/faInternationaI' target='_blank' className="py-2 text-black hover:text-gray-600"><i className="devicon-twitter-original me-2"></i>Twitter</a>
                </nav>
            </Drawer>

            <Layout>
                <Sider
                    style={siderStyle}
                    collapsible
                    collapsed={collapsed}
                    theme="light"
                    trigger={null}
                    breakpoint="sm"
                    collapsedWidth={isMobile ? 0 : collapsedWidthValue}
                    width={collapsed ? collapsedWidthValue : expandedWidthValue}
                >
                    <div
                        className="logo"
                        style={{
                            height: 32,
                            margin: 16,
                            color: 'white',
                            fontSize: 20,
                            fontWeight: 'bold',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                    </div>
                    {user.userType === "admin" && user.userType !== "user" &&
                        <h1 className='font-bold text-start ms-2 mt-8 mb-2 font-outfit'>
                            Admin panel
                        </h1>}
                    <Menu
                        theme="light"
                        mode="inline"
                        className='font-outfit'
                        selectedKeys={[selectedKey]} // Set the selected keys to highlight the active link
                        onClick={handleMenuClick} // Update selected key on click
                        items={[
                            ...(user.userType === "admin" && user.userType !== "user" ? [
                                {
                                    key: '21',
                                    icon: <UserOutlined />,
                                    label: (<Link
                                        to={`/admin/${uid}/user`}
                                        onClick={() => { if (isMobile) setCollapsed(true); }}>
                                        Users
                                    </Link>
                                    ),
                                },
                                {
                                    key: '22',
                                    icon: <AppstoreAddOutlined />,
                                    label: (<Link
                                        to={`/admin/${uid}/addservice`}
                                        onClick={() => { if (isMobile) setCollapsed(true); }}>
                                        Add Service
                                    </Link>
                                    ),
                                },
                                {
                                    key: '23',
                                    icon: <AppstoreOutlined />,
                                    label: (<Link
                                        to={`/admin/${uid}/showservice`}
                                        onClick={() => { if (isMobile) setCollapsed(true); }}>
                                        Show Services
                                    </Link>
                                    ),
                                },
                                {
                                    key: '24',
                                    icon: <UserOutlined />,
                                    label: (<Link
                                        to={`/admin/${uid}/showorder`}
                                        onClick={() => { if (isMobile) setCollapsed(true); }}>
                                        Order History
                                    </Link>
                                    ),
                                },
                                {
                                    key: '25',
                                    icon: <UsergroupAddOutlined />,
                                    label: (
                                        <Link
                                            to={`/admin/${uid}/showrefers`}
                                            onClick={() => { if (isMobile) setCollapsed(true); }}>
                                            Referral code generation
                                        </Link>
                                    ),
                                },
                                {
                                    key: '26',
                                    icon: <UserSwitchOutlined />,
                                    label: (
                                        <Link
                                            to={`/admin/${uid}/showavails`}
                                            onClick={() => { if (isMobile) setCollapsed(true); }}>
                                            Orders by reference
                                        </Link>

                                    ),
                                },
                            ] : []),
                        ]}
                    />
                    {user.userType === "admin" &&
                        <h1 className='font-bold text-start ms-2 mt-8 mb-2 font-outfit'>
                            User panel
                        </h1>}
                    <Menu
                        theme="light"
                        mode="inline"
                        className='font-outfit'
                        selectedKeys={[selectedKey]} // Set the selected keys to highlight the active link
                        onClick={handleMenuClick} // Update selected key on click
                        items={[
                            {
                                key: '1',
                                icon: <HomeOutlined />,
                                label: (
                                    <Link
                                        to="/"
                                        onClick={() => { if (isMobile) setCollapsed(true); }}
                                    >
                                        Home
                                    </Link>
                                ),
                            },
                            {
                                key: '2',
                                icon: <BulbOutlined />,
                                label: (
                                    <Link
                                        to="/service"
                                        onClick={() => { if (isMobile) setCollapsed(true); }}>
                                        Services
                                    </Link>
                                ),
                            },
                            {
                                key: '3',
                                icon: <QrcodeOutlined />,
                                label: (
                                    <Link
                                        to="/generatecode"
                                        onClick={() => { if (isMobile) setCollapsed(true); }}>
                                        Referral program
                                    </Link>
                                ),
                            },
                        ]}
                    />
                </Sider>
                <Content
                    style={{
                        margin: isMobile ? '0px 0 0 0' : `0px 0px 0 ${collapsed ? collapsedWidthValue : expandedWidthValue}px`,
                        overflow: 'initial',
                        transition: 'margin-left 0.3s',
                        display: 'flex',
                        flexDirection: 'column',
                        minHeight: '100vh'
                    }}
                    className='font-outfit'
                >
                    <div
                        className="bg-customBlue"
                        style={{
                            flex: 1,
                            minHeight: 360,
                            overflow: 'auto',
                            backgroundColor: '#fff',
                            margin: '0',
                        }}
                    >
                        <ScrollToTop />
                        <Routing />
                    </div>
                    <Footer
                        className='font-outfit'
                        style={{
                            textAlign: 'center',
                            color: 'white',
                            backgroundColor: 'black',
                            marginTop: 'auto',
                        }}
                    >
                        &copy; {new Date().getFullYear()} FA Internationals. All rights reserved.
                    </Footer>
                </Content>
            </Layout>
        </Layout>
    );
};

export default SideBar;
