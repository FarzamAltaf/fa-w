import { createContext, useContext, useEffect, useState } from "react";
import { getFirestore, doc, getDoc } from "firebase/firestore";
import { UserContext } from "./userContext";

export const ReferralContext = createContext();

function ReferralContextProvider({ children }) {
    const [referral, setReferral] = useState({ isAvailable: false, data: null });
    const db = getFirestore(); // Firestore instance
    const { user } = useContext(UserContext);

    useEffect(() => {
        const fetchReferralData = async () => {
            if (!user || !user.id) {
                // console.log("User ID is null!"); // This should now log when user is not logged in
                setReferral({ isAvailable: false, data: null }); // Set referral state
                return; // Exit the function early
            }

            const docRef = doc(db, "referralCodes", user.id); // Assuming uid is used as document ID

            try {
                const docSnap = await getDoc(docRef); // Wait for the document to be fetched

                if (docSnap.exists()) {
                    const referralData = docSnap.data();
                    setReferral({ isAvailable: true, data: referralData }); // Set referral data in state
                    // console.log("Referral Data => ", referralData);
                    // console.log("Referral Code => ", referral.data?.referralCode);


                } else {
                    // console.log("No such document of referral!", referral);
                    // Ensuring isAvailable remains false and data stays null
                    setReferral({ isAvailable: false, data: null });
                }
            } catch (error) {
                console.error("Error fetching referral data:", error);
                // Ensuring isAvailable remains false and data stays null
                setReferral({ isAvailable: false, data: null });
            }
        };

        // Check if user exists before fetching data
        if (user && user.id) {
            fetchReferralData();
        }
    }, [db, user]); // Only include db and user in the dependency array

    return (
        <ReferralContext.Provider value={{ referral, setReferral }}>
            {children}
        </ReferralContext.Provider>
    );
}

export default ReferralContextProvider;
