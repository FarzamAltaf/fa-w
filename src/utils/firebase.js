
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyAJ-5_m_LaEUVQ_nKbSS36koAU",
    authDomain: "fa.firebaseapp.com",
    projectId: "fa",
    storageBucket: "fa.appspot.com",
    messagingSenderId: "980459187403",
    appId: "1:98045:web:4872dc1a26cd22b871bf4e",
    measurementId: "G-FHKWB3"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };