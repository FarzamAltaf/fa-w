import { createContext, useContext, useEffect, useState } from "react";
import { UserContext } from "./userContext";

// Create Notification Context
export const NotificationContext = createContext();

function NotificationContextProvider({ children }) {
    const { user } = useContext(UserContext); // User context se user data lena
    const [notifications, setNotifications] = useState([]);
    const [isLoaded, setIsLoaded] = useState(true);
    const [loading, setLoading] = useState(true); // Add loading state for user.username

    // Load notifications from localStorage on initial mount
    useEffect(() => {
        const storedNotifications = localStorage.getItem('notifications');
        if (storedNotifications) {
            setNotifications([...JSON.parse(storedNotifications)]);
        }
        setIsLoaded(false);
    }, []);

    // Update localStorage whenever notifications array changes
    useEffect(() => {
        if (!isLoaded) {
            localStorage.setItem('notifications', JSON.stringify(notifications));
        }
    }, [notifications, isLoaded]);

    // Function to check if a notification exists by id
    function isNotificationAdded(id) {
        const arr = [...notifications];
        let notificationIndex = arr.findIndex((data) => data.id === id);
        return notificationIndex !== -1 ? arr[notificationIndex] : null;
    }

    // Function to add a notification
    function addNotification(newNotification) {
        setNotifications([...notifications, newNotification]);
    }

    // Function to remove a notification by id
    function removeNotification(id) {
        const updatedNotifications = notifications.filter((item) => item.id !== id);
        setNotifications(updatedNotifications);
    }

    // Automatically add a notification when the user is logged in
    useEffect(() => {
        const checkUserLogin = async () => {
            // Wait until user.username is not undefined
            let maxWaitTime = 3000; // 3 seconds
            let intervalTime = 100; // Check every 100ms
            let waitedTime = 0;

            while (!user.username && waitedTime < maxWaitTime) {
                await new Promise((resolve) => setTimeout(resolve, intervalTime));
                waitedTime += intervalTime;
            }

            setLoading(false); // Loading is done now

            if (user.isLogin && !isNotificationAdded('login-notification')) {
                addNotification({
                    id: 'login-notification',
                    message: 'You are logged in!',
                    description: `welcome back to our platform.`,
                    timestamp: new Date().toISOString(),
                });
            }
        };

        checkUserLogin();
    }, [user.isLogin]);


    return (
        <NotificationContext.Provider value={{
            notifications,
            addNotification,
            isNotificationAdded,
            removeNotification
        }}>
            {children}
        </NotificationContext.Provider>
    );
}

export default NotificationContextProvider;
