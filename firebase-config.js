// Firebase configuration and initialization
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

const firebaseConfig = {
    apiKey: "AIzaSyDdDVQwpyp8nX90zmAGqHngc8htI1baXpU",
    authDomain: "origin-2c0ea.firebaseapp.com",
    projectId: "origin-2c0ea",
    storageBucket: "origin-2c0ea.firebasestorage.app",
    messagingSenderId: "675318806304",
    appId: "1:675318806304:web:ce4bf680a7e6a4a6d00945",
    measurementId: "G-QX41WPRT9B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };