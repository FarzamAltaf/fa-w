import SideBar from "./Component/Navigation/SideBar";
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Signup from "./pages/auth/signup";
import Signin from "./pages/auth/signin";
import Auth from "./pages/auth/auth";
import Notfound from "./pages/notfound";
import CheckEmail from "./pages/auth/checkemail";
import UserContextProvider from "./context/userContext";
import NotificationContextProvider from "./context/notification";

function App() {

  return (
    <UserContextProvider>
      <NotificationContextProvider>
        <BrowserRouter>
          <Routing />
        </BrowserRouter>
      </NotificationContextProvider>
    </UserContextProvider>
  );
}

const Routing = () => {
  const location = useLocation(); // Get the current location
  const isAuthRoute = location.pathname.startsWith("/auth"); // Check if the current route starts with "/auth"

  return (
    <>
      {!isAuthRoute && <SideBar />} {/* Hide SideBar if on auth route */}
      <Routes>
        <Route path="/auth">
          <Route index element={<Auth />} />
          <Route path="signup" element={<Signup />} />
          <Route path="signin" element={<Signin />} />
          <Route path="verify" element={<CheckEmail />} />
          <Route path="*" element={<Notfound innerText="Oops! This auth page isn’t available." />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
