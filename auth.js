const API_BASE_URL = "http://localhost:5000";

async function registerUser(event) {
    event.preventDefault();

    const fullName = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    if (password.length < 6) {
        alert("Password must be at least 6 characters.");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullName: fullName,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message);
            return;
        }

        localStorage.setItem("geoTerrainLoggedInUser", JSON.stringify(data.user));

        alert("Registration successful!");
        window.location.href = "index.html";

    } catch (error) {
        console.error("Registration error:", error);
        alert("Could not connect to server. Make sure backend is running.");
    }
}

async function loginUser(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!data.success) {
            alert(data.message);
            return;
        }

        localStorage.setItem("geoTerrainLoggedInUser", JSON.stringify(data.user));

        alert("Login successful!");
        window.location.href = "index.html";

    } catch (error) {
        console.error("Login error:", error);
        alert("Could not connect to server. Make sure backend is running.");
    }
}

function getLoggedInUser() {
    return JSON.parse(localStorage.getItem("geoTerrainLoggedInUser"));
}

function logoutUser() {
    localStorage.removeItem("geoTerrainLoggedInUser");
    alert("Logged out successfully.");
    window.location.href = "index.html";
}

function updateNavbarAuth() {
    const authMenu = document.getElementById("authMenu");

    if (!authMenu) {
        return;
    }

    const loggedInUser = getLoggedInUser();

    const currentPage = window.location.pathname.split("/").pop();

    function active(pageName) {
        return currentPage === pageName ? "active" : "";
    }

    if (loggedInUser) {
        authMenu.innerHTML = `
            <li><a href="index.html" class="${active("index.html")}">Home</a></li>
            <li><a href="map.html" class="${active("map.html")}">Terrain Map</a></li>
            <li><a href="about.html" class="${active("about.html")}">About</a></li>
            <li><a href="profile.html" class="${active("profile.html")}">Profile</a></li>
            <li>
                <button class="logout-btn" onclick="logoutUser()">
                    Logout
                </button>
            </li>
        `;
    } else {
        authMenu.innerHTML = `
            <li><a href="index.html" class="${active("index.html")}">Home</a></li>
            <li><a href="map.html" class="${active("map.html")}">Terrain Map</a></li>
            <li><a href="about.html" class="${active("about.html")}">About</a></li>
            <li><a href="login.html" class="${active("login.html")}">Login</a></li>
            <li><a href="register.html" class="${active("register.html")}">Sign Up</a></li>
        `;
    }
}

function protectPage() {
    const loggedInUser = getLoggedInUser();

    if (!loggedInUser) {
        alert("Please login first to access this page.");
        window.location.href = "login.html";
    }
}

function loadProfileData() {
    const loggedInUser = getLoggedInUser();

    if (!loggedInUser) {
        return;
    }

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");

    if (profileName) {
        profileName.textContent = loggedInUser.name;
    }

    if (profileEmail) {
        profileEmail.textContent = loggedInUser.email;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    updateNavbarAuth();

    if (document.body.classList.contains("protected-page")) {
        protectPage();
    }

    loadProfileData();
});