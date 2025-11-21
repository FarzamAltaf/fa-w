import { useEffect, useState } from 'react';
import { Badge, Button, Form, Input, Modal, Popconfirm, Table } from 'antd';
import { db } from '../../utils/firebase'; // Adjust the import based on your project structure
import { collection, updateDoc, deleteDoc, doc, onSnapshot } from 'firebase/firestore';
import { DeleteOutlined, FormOutlined } from '@ant-design/icons';
import Heading from '../../Component/basic/heading';
import { Helmet } from 'react-helmet';
import Logo from "../../assets/brand/fa-internationals-logo.png";

const User = () => {
    const [dataSource, setDataSource] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [form] = Form.useForm();

    const [admins, setAdmin] = useState([]);
    const [users, setUsers] = useState([]);

    useEffect(() => {
        const AdminData = dataSource.filter(user => user.userType === 'admin');
        setAdmin(AdminData);
        const UserData = dataSource.filter(user => user.userType === 'user');
        setUsers(UserData);
    }, [dataSource])



    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, 'users'), (querySnapshot) => {
            const client = querySnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));
            setDataSource(client);
        });

        // Clean up subscription on unmount
        return () => unsubscribe();
    }, []);

    const handleDelete = async (id) => {
        await deleteDoc(doc(db, 'users', id));
        setDataSource(dataSource.filter(item => item.id !== id));
    };

    const showModal = (user) => {
        setCurrentUser(user);
        form.setFieldsValue(user); // Set the form fields with current user data
        setIsModalVisible(true);
    };

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            const userRef = doc(db, 'users', currentUser.id);
            await updateDoc(userRef, values);
            const newData = dataSource.map(item => (item.id === currentUser.id ? { ...item, ...values } : item));
            setDataSource(newData);
            setIsModalVisible(false);
        } catch (err) {
            console.log('Update failed:', err);
        }
    };

    const handleCancel = () => {
        setIsModalVisible(false);
    };

    const columns = [
        {
            title: 'Username',
            dataIndex: 'username',
        },
        {
            title: 'Email',
            dataIndex: 'email',
        },
        {
            title: 'User  Type',
            dataIndex: 'userType',
            render: (userType) => {
                if (userType === 'admin') {
                    return <Badge count={"Admin"} showZero color="#2ec4b6" />
                } else if (userType === 'user') {
                    return <Badge count={"User"} showZero color="black" />
                } else {
                    return <Badge count={"Guest"} showZero color="gray" />
                }
            }
        },
        {
            title: 'Operation',
            dataIndex: 'operation',
            render: (_, record) => (
                <div className='flex gap-2'>
                    <Button onClick={() => showModal(record)} className='bg-customBlue text-white'><FormOutlined />Edit</Button>
                    <Popconfirm title="Sure to delete?" onConfirm={() => handleDelete(record.id)}>
                        <Button className='bg-black text-white hover:bg-black hover:text-white'><DeleteOutlined />Delete</Button>
                    </Popconfirm>
                </div>
            ),
        },
    ];

    return (
        <>
            <Helmet>
                <meta name="description" content="FA Internationals is a full-service digital product and services agency dedicated to helping businesses thrive in the digital world." />
                <meta name="keywords" content="FA Internationals, software development, digital marketing, SEO services, website development, FA International" />
                <meta property="og:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta property="og:description" content="FA Internationals offers digital services like software development, SEO optimization, and digital marketing." />
                <meta property="og:image" content={Logo} />
                <meta name="twitter:title" content="FA Internationals - Your Business Our Responsibility" />
                <meta name="twitter:description" content="FA Internationals offers digital services to help businesses excel." />
                <title>User Dashboard | FA Internationals</title>
            </Helmet>
            <div className='mx-6'>
                <div className='mt-24 mb-8 text-lg'>
                    <Heading text={`User Dashboard:`} span={` ${dataSource.length} `} textTwo={`active users on this platform.`} classes={"text-2xl"} />
                    <Heading text={"Total Users: "} span={`${users.length}`} />
                    <Heading text={"Total Admins: "} span={`${admins.length}`} />
                </div>
                <Table
                    bordered
                    dataSource={dataSource}
                    columns={columns}
                    className='whitespace-nowrap'
                    rowKey="id"
                />
                <Modal
                    title="Edit User"
                    visible={isModalVisible}
                    onOk={handleOk}
                    onCancel={handleCancel}
                >
                    <Form form={form} layout="vertical">
                        <Form.Item
                            name="username"
                            label="Username"
                            rules={[{ required: true, message: 'Username is required.' }]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="email"
                            label="Email"
                            rules={[{ required: true, message: 'Email is required.' }]}
                        >
                            <Input />
                        </Form.Item>
                        <Form.Item
                            name="userType"
                            label="User  Type"
                            rules={[{ required: true, message: 'User  Type is required.' }]}
                        >
                            <Input />
                        </Form.Item>
                    </Form>
                </Modal>
            </div>
        </>
    );
};

export default User;