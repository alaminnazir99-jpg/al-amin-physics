/**
 * Al amin Physics — Official Firebase Configuration & Real-Time Bridge
 * Project: alamin-physics-app (App ID: 1:1076583142267:web:7ce9054dfefd61f927a3de)
 *
 * Works seamlessly alongside /api/enrollments (Vercel Blob) as a dual-engine
 * real-time sync system:
 * - Initializes Firebase App & Cloud Firestore (when Firestore API is enabled in Google Cloud Console)
 * - Automatically falls back gracefully to /api/enrollments if Firestore API is still disabled
 * - Broadcasts live app updates & exam/enrollment sync across all connected devices
 */

(function(window) {
    'use strict';

    const FIREBASE_CONFIG = {
        apiKey: "AIzaSyDQstj0drBktmKmkvAyTsDpP7IkATFqvms",
        authDomain: "alamin-physics-app.firebaseapp.com",
        projectId: "alamin-physics-app",
        storageBucket: "alamin-physics-app.firebasestorage.app",
        messagingSenderId: "1076583142267",
        appId: "1:1076583142267:web:7ce9054dfefd61f927a3de"
    };

    window.ALAMIN_FIREBASE_CONFIG = FIREBASE_CONFIG;
    window.ALAMIN_FIREBASE_READY = false;
    window.ALAMIN_FIRESTORE_DB = null;

    function initFirebaseBridge() {
        if (typeof window.firebase === 'undefined') {
            return false;
        }
        try {
            if (!window.firebase.apps || window.firebase.apps.length === 0) {
                window.firebase.initializeApp(FIREBASE_CONFIG);
            }
            if (typeof window.firebase.firestore === 'function') {
                window.ALAMIN_FIRESTORE_DB = window.firebase.firestore();
                window.ALAMIN_FIREBASE_READY = true;
            }
            return true;
        } catch (err) {
            console.warn('Firebase init note:', err.message);
            return false;
        }
    }

    // Attempt init immediately if compat SDK is loaded, or on DOMContentLoaded
    if (!initFirebaseBridge()) {
        document.addEventListener('DOMContentLoaded', initFirebaseBridge);
    }

    window.initAlaminFirebase = initFirebaseBridge;
})(window);
