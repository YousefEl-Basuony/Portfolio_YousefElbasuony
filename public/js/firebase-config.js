// ========================================
// Firebase Configuration
// Project: yousef-el-basuony
// ========================================
//
// IMPORTANT: Update the values below with your actual Firebase config.
// Find these in: Firebase Console > Project Settings > General > Your apps > Web app
// If you don't have a web app registered yet:
//   1. Go to Firebase Console > Project Settings
//   2. Click "Add app" > Web
//   3. Copy the config values here
//
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyDt4dRfCOJGP0ry6f5K1haWOjhsdIzH7B0",
    authDomain: "yousef-el-basuony.firebaseapp.com",
    projectId: "yousef-el-basuony",
    storageBucket: "yousef-el-basuony.firebasestorage.app",
    messagingSenderId: "952183832331",
    appId: "1:952183832331:web:3f2e8c86ccb6ecbcda2c0e",
    measurementId: "G-2V24WM6NW8"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
// Storage removed — using image URLs stored in Firestore instead
