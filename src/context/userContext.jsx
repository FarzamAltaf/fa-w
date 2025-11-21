import { createContext, useEffect, useState } from "react";
import { auth } from "../utils/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, getDoc } from "firebase/firestore";

export const UserContext = createContext();

function UserContextProvider({ children }) {
    const [user, setUser] = useState({ isLogin: false, email: "", data: null });
    const db = getFirestore(); // Firestore instance

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (currentUser) {
                console.log("Current user details =>", currentUser.email, currentUser.displayName)
                // setUser({ isLogin: true, email: currentUser.email });

                const docRef = doc(db, "users", currentUser.uid); // Assuming UID is used as document ID in Firestore
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const userData = docSnap.data();
                    // Set the user data from Firestore and mark as logged in
                    setUser({
                        isLogin: true,
                        ...userData, // Populate state directly from Firestore data
                    });
                    console.log("User is Logged in => ", userData);
                } else {
                    console.log("No such document!");
                }
            } else {
                setUser({ isLogin: false, email: "", data: null });
                console.log("User is not Logged in");
            }
        });

        return () => unsubscribe(); // Cleanup subscription on unmount
    }, [db]);

    return (
        <UserContext.Provider value={{ user, setUser }}>
            {children}
        </UserContext.Provider>
    );
}

export default UserContextProvider;
