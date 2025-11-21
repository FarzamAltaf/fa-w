import "../../App.css";
import HexagonImage from "../../Component/Design/hexaImage";
import Button from "../../Component/basic/button";
import Heading from "../../Component/basic/heading";
import Logo from "../../assets/brand/hexagon-logo.png";
import LogoTitle from "../../assets/brand/hexagon-logo.png";
import { message } from 'antd';
import { sendEmailVerification } from "firebase/auth"; // Import Firebase method
import { auth } from "../../utils/firebase"; // Import your Firebase auth instance
import { MailOutlined } from '@ant-design/icons';
import { Helmet } from "react-helmet";

const CheckEmail = () => {
    const [messageApi, contextHolder] = message.useMessage();
    const user = auth.currentUser; // Get the current user

    const resendVerificationEmail = () => {
        if (user) {
            sendEmailVerification(user)
                .then(() => {
                    messageApi.open({
                        type: 'success',
                        content: 'Verification email resent! Please check your inbox.',
                    });
                })
                .catch(() => {
                    messageApi.open({
                        type: 'error',
                        content: 'Failed to resend verification email. Please try again.',
                    });
                });
        } else {
            messageApi.open({
                type: 'error',
                content: 'No user is currently logged in.',
            });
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
                <title>Check your email | FA Internationals</title>
            </Helmet>
            {contextHolder}
            <section className="min-h-screen flex items-center justify-center">
                <div className="flex items-center justify-center py-10 sm:py-16 lg:py-24 w-full">
                    <div className="xl:mx-auto w-full px-4 max-w-sm 2xl:max-w-md">
                        <div className="mb-2 flex justify-center">
                            <HexagonImage src={Logo} />
                        </div>
                        <Heading text={"Verify your email address"} classes={"text-center text-2xl mb-3"} />
                        {/* Display email address if user is logged in */}
                        <p className="text-center">We have sent a verification link to {user ? user.email : 'your email'}.</p>
                        <p className="my-6 text-center">
                            Click on the link to complete the verification process.
                            If you don't see the email in your inbox, please check your spam folder.
                        </p>
                        <p className="my-6 text-center">
                            Sometimes, the verification email may take between 3 to 5 minutes to arrive.
                        </p>
                        <Button
                            onClick={resendVerificationEmail}
                            extra1={<MailOutlined className="me-3" />}
                            text={"Resend Verification Email"}
                            color={"w-full bg-black py-1"}
                        />
                    </div>
                </div>
            </section>
        </>
    );
}

export default CheckEmail;
