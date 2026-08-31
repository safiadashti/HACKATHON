// ======================================================
// FIXORA - COMPLETE FIREBASE APP.JS
// Booking + Dashboard + Auth + AI + Reviews
// ======================================================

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
    set,
    get,
    push,
    update,
    onValue
} from "https://www.gstatic.com/firebasejs/12.18.0/firebase-database.js";


// ======================================================
// FIREBASE CONFIG
// ======================================================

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


// ======================================================
// INITIALIZE
// ======================================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);


// ======================================================
// GLOBAL VARIABLES
// ======================================================

let currentUser = null;
let userRole = "customer";
let allProviders = [];
let selectedAIService = "";
let selectedAIProvider = null;
let dashboardUnsubscribe = null;


// ======================================================
// SWEET ALERT
// ======================================================

function showSuccess(title, text) {
    if (typeof Swal !== "undefined") {
        return Swal.fire({
            icon: "success",
            title,
            text,
            confirmButtonColor: "#7c3aed"
        });
    }

    alert(title + "\n" + text);
}


function showError(title, text) {
    if (typeof Swal !== "undefined") {
        return Swal.fire({
            icon: "error",
            title,
            text,
            confirmButtonColor: "#7c3aed"
        });
    }

    alert(title + "\n" + text);
}


function showWarning(title, text) {
    if (typeof Swal !== "undefined") {
        return Swal.fire({
            icon: "warning",
            title,
            text,
            confirmButtonColor: "#7c3aed"
        });
    }

    alert(title + "\n" + text);
}


function showInfo(title, text) {
    if (typeof Swal !== "undefined") {
        return Swal.fire({
            icon: "info",
            title,
            text,
            confirmButtonColor: "#7c3aed"
        });
    }

    alert(title + "\n" + text);
}


// ======================================================
// PROVIDERS
// ======================================================

const initialProviders = [

    {
        id: "p1",
        name: "Alex Mercer",
        service: "Plumbing",
        location: "Downtown Central",
        experience: "6 Years",
        price: 50,
        rating: 4.9,
        totalRatings: 28
    },

    {
        id: "p2",
        name: "Sarah Jenkins",
        service: "Electrical",
        location: "Westside Hub",
        experience: "8 Years",
        price: 65,
        rating: 4.8,
        totalRatings: 42
    },

    {
        id: "p3",
        name: "CleanSweep Elite",
        service: "Cleaning",
        location: "North Park",
        experience: "4 Years",
        price: 35,
        rating: 4.6,
        totalRatings: 19
    },

    {
        id: "p4",
        name: "CoolAir Express",
        service: "AC Repair",
        location: "Downtown Central",
        experience: "7 Years",
        price: 60,
        rating: 4.9,
        totalRatings: 31
    },

    {
        id: "p5",
        name: "Elena Rostova",
        service: "Painting",
        location: "East Metro",
        experience: "5 Years",
        price: 45,
        rating: 4.7,
        totalRatings: 14
    },

    {
        id: "p6",
        name: "David Miller",
        service: "Plumbing",
        location: "South District",
        experience: "12 Years",
        price: 80,
        rating: 5,
        totalRatings: 56
    }

];


// ======================================================
// AUTH STATE
// ======================================================

onAuthStateChanged(auth, async (user) => {

    try {

        if (!user) {

            currentUser = null;
            userRole = null;

            const authBtn = document.getElementById("auth-btn");
            const profile = document.getElementById("user-profile");
            const dashboard = document.getElementById("dashboard-section");

            if (authBtn) authBtn.style.display = "block";
            if (profile) profile.style.display = "none";
            if (dashboard) dashboard.style.display = "none";

            document
                .querySelectorAll(".auth-required")
                .forEach(el => {
                    el.style.display = "none";
                });

            if (dashboardUnsubscribe) {
                dashboardUnsubscribe();
                dashboardUnsubscribe = null;
            }

            return;
        }


        currentUser = user;


        // ==================================================
        // GET USER DATA
        // ==================================================

        const userRef = ref(db, `users/${user.uid}`);
        const snapshot = await get(userRef);


        if (snapshot.exists()) {

            const userData = snapshot.val();

            userRole = userData.role || "customer";

            const name =
                userData.name ||
                user.displayName ||
                user.email.split("@")[0];

            const displayName =
                document.getElementById("user-display-name");

            if (displayName) {
                displayName.textContent =
                    `${name} (${userRole.toUpperCase()})`;
            }

        } else {

            userRole = "customer";

            const displayName =
                document.getElementById("user-display-name");

            if (displayName) {
                displayName.textContent = user.email;
            }
        }


        // ==================================================
        // SHOW USER
        // ==================================================

        const authBtn =
            document.getElementById("auth-btn");

        const profile =
            document.getElementById("user-profile");


        if (authBtn) {
            authBtn.style.display = "none";
        }

        if (profile) {
            profile.style.display = "flex";
        }


        document
            .querySelectorAll(".auth-required")
            .forEach(el => {
                el.style.display = "block";
            });


        // ==================================================
        // LOAD DASHBOARD
        // ==================================================

        loadDashboard();

    } catch (error) {

        console.error("Auth State Error:", error);

        showError(
            "Authentication Error",
            error.message || "Unable to load account."
        );
    }

});


// ======================================================
// SEED PROVIDERS
// ======================================================

async function seedProviders() {

    try {

        const providersRef = ref(db, "providers");

        const snapshot = await get(providersRef);


        if (!snapshot.exists()) {

            const providerData = {};

            initialProviders.forEach(provider => {

                providerData[provider.id] = provider;

            });

            await set(
                providersRef,
                providerData
            );
        }


        fetchProviders();

    } catch (error) {

        console.error("Provider Error:", error);

    }

}


// ======================================================
// FETCH PROVIDERS
// ======================================================

function fetchProviders() {

    const providersRef =
        ref(db, "providers");


    onValue(
        providersRef,
        snapshot => {

            allProviders = [];

            if (snapshot.exists()) {

                const data = snapshot.val();

                Object.keys(data).forEach(id => {

                    allProviders.push({
                        id,
                        ...data[id]
                    });

                });
            }


            renderProviders(allProviders);

        }
    );

}


// ======================================================
// RENDER PROVIDERS
// ======================================================

function renderProviders(providers) {

    const grid =
        document.getElementById("providers-grid");

    if (!grid) return;


    grid.innerHTML = "";


    if (!providers.length) {

        grid.innerHTML =
            "<p>No service providers found.</p>";

        return;
    }


    providers.forEach(provider => {

        const card = document.createElement("div");

        card.className =
            "card provider-card";


        card.innerHTML = `

            <div>

                <div class="card-header">

                    <span class="provider-name">
                        ${provider.name}
                    </span>

                    <span class="service-badge">
                        ${provider.service}
                    </span>

                </div>

                <div class="card-details">

                    <p>
                        <i class="fa-solid fa-location-dot"></i>
                        ${provider.location}
                    </p>

                    <p>
                        <i class="fa-solid fa-award"></i>
                        ${provider.experience} Experience
                    </p>

                    <p class="rating">
                        <i class="fa-solid fa-star"></i>
                        ${provider.rating}
                        (${provider.totalRatings || 0} reviews)
                    </p>

                </div>

            </div>


            <div>

                <div class="price">
                    $${provider.price}
                    <span>/ hour</span>
                </div>

                <button
                    class="btn btn-purple btn-block request-btn"
                    data-id="${provider.id}">
                    <i class="fa-solid fa-calendar-check"></i>
                    Request Service
                </button>

            </div>

        `;


        const button =
            card.querySelector(".request-btn");


        button.addEventListener(
            "click",
            () => {

                openBookingModal(
                    provider.id,
                    provider.name,
                    provider.service
                );

            }
        );


        grid.appendChild(card);

    });

}


// ======================================================
// SEARCH
// ======================================================

window.filterServices = function () {

    const input =
        document.getElementById("search-input");

    if (!input) return;


    const term =
        input.value.trim().toLowerCase();


    const filtered =
        allProviders.filter(provider => {

            return (

                provider.name
                    .toLowerCase()
                    .includes(term)

                ||

                provider.service
                    .toLowerCase()
                    .includes(term)

                ||

                provider.location
                    .toLowerCase()
                    .includes(term)

            );

        });


    renderProviders(filtered);

};


// ======================================================
// CATEGORY FILTER
// ======================================================

window.filterCategory =
function (category, button) {

    document
        .querySelectorAll(".chip")
        .forEach(chip =>
            chip.classList.remove("active")
        );


    if (button) {
        button.classList.add("active");
    }


    if (category === "all") {

        renderProviders(allProviders);

        return;
    }


    const filtered =
        allProviders.filter(
            provider =>
                provider.service === category
        );


    renderProviders(filtered);

};


// ======================================================
// OPEN BOOKING MODAL
// ======================================================

window.openBookingModal =
function (providerId, providerName, service) {

    if (!currentUser) {

        showInfo(
            "Login Required",
            "Please login before booking."
        ).then(() => {
            openAuthModal();
        });

        return;
    }


    const form =
        document.getElementById("booking-form");

    if (form) {
        form.reset();
    }


    document.getElementById(
        "booking-provider-id"
    ).value = providerId;


    document.getElementById(
        "booking-service-name"
    ).value = service;


    document.getElementById(
        "booking-provider-name"
    ).textContent =
        `Target Provider: ${providerName} (${service})`;


    setBookingDateMin();


    document.getElementById(
        "booking-modal"
    ).style.display = "flex";

};


// ======================================================
// DATE
// ======================================================

function setBookingDateMin() {

    const dateInput =
        document.getElementById("booking-date");

    if (!dateInput) return;


    const today = new Date();

    const year =
        today.getFullYear();

    const month =
        String(today.getMonth() + 1)
            .padStart(2, "0");

    const day =
        String(today.getDate())
            .padStart(2, "0");


    dateInput.min =
        `${year}-${month}-${day}`;

}


// ======================================================
// ⭐ CREATE BOOKING
// ======================================================

window.submitBooking =
async function (event) {

    event.preventDefault();


    if (!currentUser) {

        showInfo(
            "Login Required",
            "Please login before booking."
        );

        return;
    }


    const providerId =
        document.getElementById(
            "booking-provider-id"
        ).value;


    const service =
        document.getElementById(
            "booking-service-name"
        ).value;


    const date =
        document.getElementById(
            "booking-date"
        ).value;


    const time =
        document.getElementById(
            "booking-time"
        ).value;


    const location =
        document.getElementById(
            "booking-location"
        ).value.trim();


    const description =
        document.getElementById(
            "booking-desc"
        ).value.trim();


    // ==================================================
    // VALIDATION
    // ==================================================

    if (!date || !time || !location || !description) {

        showWarning(
            "Missing Information",
            "Please fill all booking fields."
        );

        return;
    }


    // ==================================================
    // GET PROVIDER
    // ==================================================

    const providerSnapshot =
        await get(
            ref(db, `providers/${providerId}`)
        );


    let provider = null;


    if (providerSnapshot.exists()) {

        provider =
            providerSnapshot.val();

    }


    // ==================================================
    // BOOKING ID
    // ==================================================

    const bookingId =
        "FIX-" +
        Math.floor(
            100000 +
            Math.random() * 900000
        );


    // ==================================================
    // IMPORTANT
    // ==================================================

    const bookingData = {

        bookingId,

        customerId:
            currentUser.uid,

        customerEmail:
            currentUser.email,

        customerName:
            currentUser.displayName ||
            currentUser.email.split("@")[0],

        providerId,

        providerName:
            provider?.name || "Service Provider",

        providerService:
            provider?.service || service,

        service,

        date,

        time,

        location,

        description,

        status: "Pending",

        hasReviewed: false,

        createdAt:
            new Date().toISOString()

    };


    try {

        // ==================================================
        // SAVE TO FIREBASE
        // ==================================================

        const bookingsRef =
            ref(db, "bookings");


        const newBookingRef =
            push(bookingsRef);


        await set(
            newBookingRef,
            bookingData
        );


        console.log(
            "BOOKING SAVED:",
            newBookingRef.key,
            bookingData
        );


        // ==================================================
        // CLOSE MODAL
        // ==================================================

        closeBookingModal();


        document
            .getElementById("booking-form")
            .reset();


        // ==================================================
        // FORCE DASHBOARD LOAD
        // ==================================================

        loadDashboard();


        // ==================================================
        // SUCCESS
        // ==================================================

        await Swal.fire({

            icon: "success",

            title: "🎉 Booking Confirmed!",

            html: `

                <p>
                    Your booking has been sent successfully.
                </p>

                <strong>Booking ID:</strong>
                ${bookingId}

                <br><br>

                <strong>Service:</strong>
                ${service}

                <br>

                <strong>Date:</strong>
                ${date}

                <br>

                <strong>Time:</strong>
                ${time}

            `,

            confirmButtonText:
                "View Dashboard",

            confirmButtonColor:
                "#7c3aed"

        });


        // ==================================================
        // SCROLL DASHBOARD
        // ==================================================

        const dashboard =
            document.getElementById(
                "dashboard-section"
            );


        if (dashboard) {

            dashboard.style.display = "block";

            dashboard.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }

    } catch (error) {

        console.error(
            "BOOKING ERROR:",
            error
        );


        showError(
            "Booking Failed",
            error.message ||
            "Unable to create booking."
        );

    }

};


// ======================================================
// ⭐ DASHBOARD
// ======================================================

function loadDashboard() {

    if (!currentUser) return;


    const section =
        document.getElementById(
            "dashboard-section"
        );


    const container =
        document.getElementById(
            "dashboard-content"
        );


    if (!section || !container) {

        console.error(
            "Dashboard HTML elements missing."
        );

        return;
    }


    section.style.display = "block";


    if (dashboardUnsubscribe) {

        dashboardUnsubscribe();

        dashboardUnsubscribe = null;
    }


    const bookingsRef =
        ref(db, "bookings");


    dashboardUnsubscribe =
        onValue(

            bookingsRef,

            snapshot => {

                container.innerHTML = "";


                if (!snapshot.exists()) {

                    container.innerHTML = `

                        <div class="card">

                            <h3>No Bookings Yet</h3>

                            <p>
                                Your bookings will appear here.
                            </p>

                        </div>

                    `;

                    return;
                }


                const data =
                    snapshot.val();


                const bookings = [];


                Object.entries(data)
                    .forEach(([key, booking]) => {

                        // =================================
                        // CUSTOMER
                        // =================================

                        if (userRole === "customer") {

                            if (
                                booking.customerId ===
                                currentUser.uid
                            ) {

                                bookings.push({
                                    key,
                                    ...booking
                                });

                            }

                        }


                        // =================================
                        // PROVIDER
                        // =================================

                        else if (
                            userRole === "provider"
                        ) {

                            if (
                                booking.providerId ===
                                currentUser.uid
                            ) {

                                bookings.push({
                                    key,
                                    ...booking
                                });

                            }

                        }

                    });


                // ==================================================
                // SORT NEWEST FIRST
                // ==================================================

                bookings.sort(
                    (a, b) =>
                        new Date(b.createdAt || 0) -
                        new Date(a.createdAt || 0)
                );


                if (!bookings.length) {

                    container.innerHTML = `

                        <div class="card">

                            <h3>
                                No Bookings Found
                            </h3>

                            <p>
                                ${
                                    userRole === "provider"
                                    ? "You have no service requests yet."
                                    : "You have not booked any service yet."
                                }
                            </p>

                        </div>

                    `;

                    return;
                }


                // ==================================================
                // RENDER BOOKINGS
                // ==================================================

                bookings.forEach(booking => {

                    const status =
                        booking.status || "Pending";


                    const safeStatus =
                        status
                            .toLowerCase()
                            .replace(/\s+/g, "-");


                    let buttons = "";


                    // ==================================================
                    // PROVIDER BUTTONS
                    // ==================================================

                    if (
                        userRole === "provider"
                    ) {

                        if (
                            status === "Pending"
                        ) {

                            buttons = `

                                <button
                                    class="btn btn-sm btn-success"
                                    onclick="updateStatus(
                                        '${booking.key}',
                                        'Accepted'
                                    )">

                                    <i class="fa-solid fa-check"></i>

                                    Accept

                                </button>


                                <button
                                    class="btn btn-sm btn-danger"
                                    onclick="updateStatus(
                                        '${booking.key}',
                                        'Rejected'
                                    )">

                                    <i class="fa-solid fa-xmark"></i>

                                    Reject

                                </button>

                            `;

                        }

                        else if (
                            status === "Accepted"
                        ) {

                            buttons = `

                                <button
                                    class="btn btn-sm btn-purple"
                                    onclick="updateStatus(
                                        '${booking.key}',
                                        'In Progress'
                                    )">

                                    <i class="fa-solid fa-play"></i>

                                    Start Work

                                </button>

                            `;

                        }

                        else if (
                            status === "In Progress"
                        ) {

                            buttons = `

                                <button
                                    class="btn btn-sm btn-success"
                                    onclick="updateStatus(
                                        '${booking.key}',
                                        'Completed'
                                    )">

                                    <i class="fa-solid fa-check-double"></i>

                                    Complete Job

                                </button>

                            `;

                        }

                    }


                    // ==================================================
                    // CUSTOMER BUTTONS
                    // ==================================================

                    if (
                        userRole === "customer"
                    ) {

                        if (
                            status === "Completed" &&
                            !booking.hasReviewed
                        ) {

                            buttons = `

                                <button
                                    class="btn btn-sm btn-purple"
                                    onclick="openReviewModal(
                                        '${booking.key}',
                                        '${booking.providerId}'
                                    )">

                                    <i class="fa-solid fa-star"></i>

                                    Review

                                </button>

                            `;

                        }

                        else if (
                            booking.hasReviewed
                        ) {

                            buttons = `

                                <span
                                    style="
                                        color:var(--success);
                                        font-weight:600;
                                    ">

                                    <i class="fa-solid fa-circle-check"></i>

                                    Review Submitted

                                </span>

                            `;

                        }

                    }


                    // ==================================================
                    // PROVIDER NAME
                    // ==================================================

                    const providerName =
                        booking.providerName ||
                        booking.providerId ||
                        "Provider";


                    // ==================================================
                    // CUSTOMER NAME
                    // ==================================================

                    const customerName =
                        booking.customerName ||
                        booking.customerEmail ||
                        "Customer";


                    container.innerHTML += `

                        <div
                            class="card dashboard-booking-card"
                            style="
                                animation:fadeIn .4s ease;
                            "
                        >

                            <div>

                                <div class="card-header">

                                    <span class="provider-name">

                                        ${booking.bookingId}

                                    </span>

                                    <span
                                        class="
                                            status-badge
                                            status-${safeStatus}
                                        "
                                    >

                                        ${status}

                                    </span>

                                </div>


                                <p>
                                    <strong>Service:</strong>
                                    ${booking.service}
                                </p>


                                ${
                                    userRole === "customer"

                                    ?

                                    `
                                    <p>
                                        <strong>Provider:</strong>
                                        ${providerName}
                                    </p>
                                    `

                                    :

                                    `
                                    <p>
                                        <strong>Customer:</strong>
                                        ${customerName}
                                    </p>
                                    `

                                }


                                <p>
                                    <strong>Scheduled:</strong>
                                    ${booking.date}
                                    |
                                    ${booking.time}
                                </p>


                                <p>
                                    <strong>Location:</strong>
                                    ${booking.location}
                                </p>


                                <p>
                                    <strong>Description:</strong>
                                    ${booking.description}
                                </p>


                                <small
                                    style="
                                        color:var(--text-muted);
                                    "
                                >

                                    Booking created:
                                    ${
                                        booking.createdAt
                                        ? new Date(
                                            booking.createdAt
                                        ).toLocaleString()
                                        : "N/A"
                                    }

                                </small>

                            </div>


                            ${
                                buttons

                                ?

                                `
                                <div
                                    style="
                                        margin-top:1rem;
                                        display:flex;
                                        gap:.5rem;
                                        flex-wrap:wrap;
                                    "
                                >

                                    ${buttons}

                                </div>
                                `

                                :

                                ""

                            }

                        </div>

                    `;

                });

            },

            error => {

                console.error(
                    "Dashboard Firebase Error:",
                    error
                );


                container.innerHTML = `

                    <div class="card">

                        <h3>
                            Dashboard Error
                        </h3>

                        <p>
                            ${error.message}
                        </p>

                    </div>

                `;

            }

        );

}


// ======================================================
// UPDATE STATUS
// ======================================================

window.updateStatus =
async function (bookingKey, newStatus) {

    if (!currentUser) return;


    try {

        const bookingRef =
            ref(
                db,
                `bookings/${bookingKey}`
            );


        const snapshot =
            await get(bookingRef);


        if (!snapshot.exists()) {

            showError(
                "Booking Not Found",
                "This booking does not exist."
            );

            return;
        }


        const booking =
            snapshot.val();


        // Provider security
        if (
            userRole === "provider" &&
            booking.providerId !== currentUser.uid
        ) {

            showError(
                "Access Denied",
                "You cannot modify this booking."
            );

            return;
        }


        const result =
            await Swal.fire({

                icon:
                    newStatus === "Rejected"
                    ? "warning"
                    : "question",

                title:
                    `${newStatus} Booking?`,

                text:
                    `Change status to ${newStatus}?`,

                showCancelButton: true,

                confirmButtonText:
                    "Yes, Continue",

                cancelButtonText:
                    "Cancel",

                confirmButtonColor:
                    newStatus === "Rejected"
                    ? "#dc2626"
                    : "#7c3aed"

            });


        if (!result.isConfirmed) return;


        await update(
            bookingRef,
            {
                status: newStatus,
                updatedAt:
                    new Date().toISOString()
            }
        );


        showSuccess(
            "Status Updated",
            `Booking is now ${newStatus}.`
        );


    } catch (error) {

        console.error(
            "Status Error:",
            error
        );


        showError(
            "Update Failed",
            error.message
        );

    }

};


// ======================================================
// REGISTER
// ======================================================

window.handleRegister =
async function (event) {

    event.preventDefault();


    const name =
        document.getElementById(
            "reg-name"
        ).value.trim();


    const email =
        document.getElementById(
            "reg-email"
        ).value.trim();


    const password =
        document.getElementById(
            "reg-password"
        ).value;


    const role =
        document.getElementById(
            "reg-role"
        ).value;


    if (password.length < 6) {

        showWarning(
            "Weak Password",
            "Password must contain at least 6 characters."
        );

        return;
    }


    try {

        const result =
            await createUserWithEmailAndPassword(
                auth,
                email,
                password
            );


        await set(
            ref(
                db,
                `users/${result.user.uid}`
            ),
            {

                name,
                email,
                role,

                createdAt:
                    new Date().toISOString()

            }
        );


        closeAuthModal();


        document
            .getElementById("register-form")
            .reset();


        showSuccess(
            "🎉 Account Created!",
            `Welcome to Fixora, ${name}!`
        );


    } catch (error) {

        console.error(error);


        let message =
            error.message;


        if (
            error.code ===
            "auth/email-already-in-use"
        ) {

            message =
                "This email is already registered.";

        }


        showError(
            "Registration Failed",
            message
        );

    }

};


// ======================================================
// LOGIN
// ======================================================

window.handleLogin =
async function (event) {

    event.preventDefault();


    const email =
        document.getElementById(
            "login-email"
        ).value.trim();


    const password =
        document.getElementById(
            "login-password"
        ).value;


    try {

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );


        closeAuthModal();


        document
            .getElementById("login-form")
            .reset();


        showSuccess(
            "👋 Welcome Back!",
            "You have successfully logged in."
        );


    } catch (error) {

        console.error(error);


        let message =
            "Email or password is incorrect.";


        if (
            error.code ===
            "auth/invalid-credential"
        ) {

            message =
                "Email or password is incorrect.";

        }


        showError(
            "Login Failed",
            message
        );

    }

};


// ======================================================
// LOGOUT
// ======================================================

window.handleLogout =
async function () {

    const result =
        await Swal.fire({

            icon: "question",

            title: "Logout?",

            text: "Are you sure?",

            showCancelButton: true,

            confirmButtonText:
                "Yes, Logout",

            cancelButtonText:
                "Cancel",

            confirmButtonColor:
                "#dc2626"

        });


    if (!result.isConfirmed) return;


    try {

        await signOut(auth);

    } catch (error) {

        showError(
            "Logout Failed",
            error.message
        );

    }

};


// ======================================================
// AUTH MODAL
// ======================================================

window.openAuthModal =
function () {

    document.getElementById(
        "auth-modal"
    ).style.display = "flex";

};


window.closeAuthModal =
function () {

    document.getElementById(
        "auth-modal"
    ).style.display = "none";

};


// ======================================================
// BOOKING MODAL
// ======================================================

window.closeBookingModal =
function () {

    document.getElementById(
        "booking-modal"
    ).style.display = "none";

};


// ======================================================
// REVIEW MODAL
// ======================================================

window.openReviewModal =
function (bookingKey, providerId) {

    document.getElementById(
        "review-booking-id"
    ).value = bookingKey;


    document.getElementById(
        "review-provider-id"
    ).value = providerId;


    document.getElementById(
        "review-modal"
    ).style.display = "flex";

};


window.closeReviewModal =
function () {

    document.getElementById(
        "review-modal"
    ).style.display = "none";

};


// ======================================================
// AUTH TABS
// ======================================================

window.switchAuthTab =
function (tab) {

    const login =
        document.getElementById(
            "login-form"
        );


    const register =
        document.getElementById(
            "register-form"
        );


    const loginTab =
        document.getElementById(
            "tab-login"
        );


    const registerTab =
        document.getElementById(
            "tab-register"
        );


    if (tab === "login") {

        login.style.display = "block";
        register.style.display = "none";

        loginTab.classList.add("active");
        registerTab.classList.remove("active");

    } else {

        login.style.display = "none";
        register.style.display = "block";

        registerTab.classList.add("active");
        loginTab.classList.remove("active");

    }

};


// ======================================================
// REVIEW
// ======================================================

window.submitReview =
async function (event) {

    event.preventDefault();


    if (!currentUser) return;


    const bookingKey =
        document.getElementById(
            "review-booking-id"
        ).value;


    const providerId =
        document.getElementById(
            "review-provider-id"
        ).value;


    const rating =
        Number(
            document.getElementById(
                "review-rating"
            ).value
        );


    const comment =
        document.getElementById(
            "review-text"
        ).value.trim();


    if (!comment) {

        showWarning(
            "Feedback Required",
            "Please write your feedback."
        );

        return;
    }


    try {

        const bookingRef =
            ref(
                db,
                `bookings/${bookingKey}`
            );


        const bookingSnapshot =
            await get(bookingRef);


        if (!bookingSnapshot.exists()) {

            showError(
                "Booking Not Found",
                "Booking not found."
            );

            return;
        }


        const booking =
            bookingSnapshot.val();


        if (
            booking.customerId !==
            currentUser.uid
        ) {

            showError(
                "Access Denied",
                "You cannot review this booking."
            );

            return;
        }


        if (
            booking.status !==
            "Completed"
        ) {

            showWarning(
                "Not Completed",
                "You can review after completion."
            );

            return;
        }


        if (booking.hasReviewed) {

            showInfo(
                "Already Reviewed",
                "You already reviewed this booking."
            );

            return;
        }


        const reviewRef =
            push(ref(db, "reviews"));


        await set(
            reviewRef,
            {

                bookingId:
                    bookingKey,

                providerId,

                customerId:
                    currentUser.uid,

                customerEmail:
                    currentUser.email,

                rating,

                comment,

                createdAt:
                    new Date().toISOString()

            }
        );


        await update(
            bookingRef,
            {
                hasReviewed: true
            }
        );


        closeReviewModal();


        document
            .getElementById("review-form")
            .reset();


        showSuccess(
            "⭐ Review Submitted!",
            "Thank you for your feedback."
        );


    } catch (error) {

        console.error(error);


        showError(
            "Review Failed",
            error.message
        );

    }

};


// ======================================================
// 🤖 AI ASSISTANT
// ======================================================

window.setProblem =
function (problem) {

    const input =
        document.getElementById(
            "problem-input"
        );


    if (!input) return;


    input.value = problem;


    solveProblem();

};


window.solveProblem =
function () {

    const input =
        document.getElementById(
            "problem-input"
        );


    const result =
        document.getElementById(
            "ai-result"
        );


    const service =
        document.getElementById(
            "ai-service"
        );


    const solution =
        document.getElementById(
            "ai-solution"
        );


    const serviceName =
        document.getElementById(
            "ai-service-name"
        );


    if (
        !input ||
        !result ||
        !service ||
        !solution ||
        !serviceName
    ) {

        console.error(
            "AI elements missing."
        );

        return;
    }


    const problem =
        input.value
            .trim()
            .toLowerCase();


    if (!problem) {

        showWarning(
            "Problem Required",
            "Please describe your problem."
        );

        return;
    }


    result.classList.add("show");


    service.textContent =
        "Analyzing...";


    solution.textContent =
        "Finding the best solution...";


    serviceName.textContent =
        "Analyzing...";


    setTimeout(() => {

        let detectedService = "";
        let providerService = "";
        let detectedSolution = "";


        if (
            problem.includes("ac") ||
            problem.includes("cooling") ||
            problem.includes("not cold")
        ) {

            detectedService =
                "CoolAir Express";

            providerService =
                "AC Repair";

            detectedSolution =
                "Your AC may need cleaning, airflow inspection or professional diagnosis.";

        }

        else if (
            problem.includes("water") ||
            problem.includes("pipe") ||
            problem.includes("leak") ||
            problem.includes("tap") ||
            problem.includes("faucet") ||
            problem.includes("drain") ||
            problem.includes("sink") ||
            problem.includes("toilet")
        ) {

            detectedService =
                "Plumbing Service";

            providerService =
                "Plumbing";

            detectedSolution =
                "A plumber can inspect the pipe, faucet, drain or water connection.";

        }

        else if (
            problem.includes("light") ||
            problem.includes("electric") ||
            problem.includes("switch") ||
            problem.includes("wire") ||
            problem.includes("socket") ||
            problem.includes("fan")
        ) {

            detectedService =
                "Electrical Service";

            providerService =
                "Electrical";

            detectedSolution =
                "The problem may involve wiring, switch, socket or power connections. Contact a qualified electrician.";

        }

        else if (
            problem.includes("clean") ||
            problem.includes("dirty") ||
            problem.includes("dust") ||
            problem.includes("sofa") ||
            problem.includes("carpet")
        ) {

            detectedService =
                "Cleaning Service";

            providerService =
                "Cleaning";

            detectedSolution =
                "A professional cleaning service can handle deep cleaning, dust, sofas and carpets.";

        }

        else if (
            problem.includes("paint") ||
            problem.includes("wall") ||
            problem.includes("colour") ||
            problem.includes("color")
        ) {

            detectedService =
                "Painting Service";

            providerService =
                "Painting";

            detectedSolution =
                "A professional painter can inspect the wall and provide painting or touch-up service.";

        }

        else {

            detectedService =
                "General Home Repair";

            providerService =
                "Home Repair";

            detectedSolution =
                "Please describe the problem in more detail so Fixora can recommend the correct service.";

        }


        selectedAIService =
            detectedService;


        selectedAIProvider =
            allProviders.find(
                provider =>
                    provider.service ===
                    providerService
            ) || null;


        service.textContent =
            detectedService;


        serviceName.textContent =
            detectedService;


        solution.textContent =
            detectedSolution;


        result.classList.add("show");


    }, 700);

};


// ======================================================
// BOOK AI SERVICE
// ======================================================

window.bookAIService =
function () {

    if (!selectedAIService) {

        showWarning(
            "No Service Selected",
            "Find a smart solution first."
        );

        return;
    }


    if (!currentUser) {

        showInfo(
            "Login Required",
            "Please login before booking."
        ).then(() => {

            openAuthModal();

        });

        return;
    }


    if (!selectedAIProvider) {

        showWarning(
            "Provider Not Found",
            "No matching provider is available."
        );

        return;
    }


    openBookingModal(
        selectedAIProvider.id,
        selectedAIProvider.name,
        selectedAIProvider.service
    );

};


// ======================================================
// CLOSE MODAL OUTSIDE
// ======================================================

window.addEventListener(
    "click",
    event => {

        const authModal =
            document.getElementById(
                "auth-modal"
            );


        const bookingModal =
            document.getElementById(
                "booking-modal"
            );


        const reviewModal =
            document.getElementById(
                "review-modal"
            );


        if (event.target === authModal) {
            closeAuthModal();
        }


        if (event.target === bookingModal) {
            closeBookingModal();
        }


        if (event.target === reviewModal) {
            closeReviewModal();
        }

    }
);


// ======================================================
// START APP
// ======================================================

document.addEventListener(
    "DOMContentLoaded",
    () => {

        setBookingDateMin();

        seedProviders();

    }
);