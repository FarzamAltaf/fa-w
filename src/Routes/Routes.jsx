// Routing.jsx
import { Routes, Route } from "react-router-dom";
import Notfound from "../pages/notfound";
import UserContextProvider from "../context/userContext";
import Service from "../pages/services";
import NotificationContextProvider from "../context/notification";
import GenerateReferal from "../pages/generateCode";
import ReferralContextProvider from "../context/referralContext";
import AvailReferral from "../pages/availRefer";

function Routing() {


    return (
        <UserContextProvider>
            <NotificationContextProvider>
                <ReferralContextProvider>
                    <Routes>
                        <Route index element={<Service />} />
                        <Route path="service" element={<Service />} />
                        <Route path="generatecode" element={<GenerateReferal />} />
                        <Route path={`/avail`} element={<AvailReferral />} />
                        <Route path="*" element={<Notfound />} />
                    </Routes>
                </ReferralContextProvider>
            </NotificationContextProvider>
        </UserContextProvider>
    );
}

export default Routing;