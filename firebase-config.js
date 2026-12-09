import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAfZ1xuW9JiW0C7Yti9MCBxqRrZcH8jzQw",
  authDomain: "juego-matematicas-3d-da4fa.firebaseapp.com",
  projectId: "juego-matematicas-3d-da4fa",
  storageBucket: "juego-matematicas-3d-da4fa.firebasestorage.app",
  messagingSenderId: "390687064881",
  appId: "1:390687064881:web:ee35fb4ef7dc9466f32610",
  measurementId: "G-2PCE2Y6TT8"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);