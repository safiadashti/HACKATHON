import { initializeApp } from "https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js";
import { 
    getDatabase, 
    ref, 
    push, 
    onValue 
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-database.js";

// Firebase Project Credentials
const firebaseConfig = {
    apiKey: "AIzaSyBfeFug9SsUdKr_ebop2-sAYFSNhF5hWSI",
    authDomain: "authentication-app-4afe1.firebaseapp.com",
    databaseURL: "https://authentication-app-4afe1-default-rtdb.firebaseio.com",
    projectId: "authentication-app-4afe1",
    storageBucket: "authentication-app-4afe1.firebasestorage.app",
    messagingSenderId: "640696005984",
    appId: "1:640696005984:web:b8e314dfb47cb878519a05",
    measurementId: "G-LQCHES2BY4"
  };


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

let currentUser = null;

// Page View Navigation
window.switchView = function(viewId) {
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('nav button').forEach(el => el.classList.remove('active'));
    
    document.getElementById(viewId).classList.add('active');
};

// Monitor Auth Changes
onAuthStateChanged(auth, (user) => {
    const userStatus = document.getElementById('userStatus');
    const btnLogout = document.getElementById('btnLogout');
    
    if (user) {
        currentUser = user;
        userStatus.innerText = `Logged in as: ${user.email}`;
        btnLogout.style.display = 'inline-block';
        loadDashboardData();
    } else {
        currentUser = null;
        userStatus.innerText = "Status: Logged Out";
        btnLogout.style.display = 'none';
        document.getElementById('ticketsTableBody').innerHTML = '<tr><td colspan="5">Authentication required to view data.</td></tr>';
    }
});

// Sign Up Handler
document.getElementById('signupForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('signupEmail').value;
    const pass = document.getElementById('signupPassword').value;

    createUserWithEmailAndPassword(auth, email, pass)
        .then(() => {
            alert('Account successfully ban gaya hai!');
            switchView('homeView');
        })
        .catch(err => alert(err.message));
});

// Login Handler
document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const pass = document.getElementById('loginPassword').value;

    signInWithEmailAndPassword(auth, email, pass)
        .then(() => {
            alert('Successfully Logged In!');
            switchView('homeView');
        })
        .catch(err => alert(err.message));
});

// Logout Handler
document.getElementById('btnLogout').addEventListener('click', () => {
    signOut(auth).then(() => alert('Logged Out!'));
});

// Ticket Submission Handler
document.getElementById('ticketForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (!currentUser) {
        alert('Ticket submit karne ke liye pehle Login karein!');
        switchView('loginView');
        return;
    }

    push(ref(database, 'tickets/'), {
        userEmail: currentUser.email,
        name: document.getElementById('custName').value,
        service: document.getElementById('custService').value,
        message: document.getElementById('custMessage').value,
        status: 'Open',
        timestamp: new Date().toISOString()
    }).then(() => {
        alert('Aapka ticket successfully submit ho gaya hai!');
        document.getElementById('ticketForm').reset();
        switchView('dashView');
    }).catch(err => alert(err.message));
});

// Real-time Database Listener
function loadDashboardData() {
    const ticketsRef = ref(database, 'tickets/');
    onValue(ticketsRef, (snapshot) => {
        const tbody = document.getElementById('ticketsTableBody');
        tbody.innerHTML = '';

        if (snapshot.exists()) {
            const data = snapshot.val();
            for (let id in data) {
                tbody.innerHTML += `
                    <tr>
                        <td>${data[id].userEmail || 'N/A'}</td>
                        <td><b>${data[id].name}</b></td>
                        <td>${data[id].service}</td>
                        <td>${data[id].message}</td>
                        <td style="color: red; font-weight: bold;">${data[id].status}</td>
                    </tr>
                `;
            }
        } else {
            tbody.innerHTML = '<tr><td colspan="5">Koi tickets nahi hain.</td></tr>';
        }
    });
}