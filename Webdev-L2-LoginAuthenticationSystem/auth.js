
// ========================================
// SECUREAUTH - AUTHENTICATION SYSTEM
// ========================================

// 1. GET REGISTERED USERS

function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

// 2. HASH PASSWORD USING SHA-256

async function hashPassword(password) {

    const encoder = new TextEncoder();

    const data = encoder.encode(password);

    const hashBuffer = await crypto.subtle.digest(
        "SHA-256",
        data
    );

    const hashArray = Array.from(new Uint8Array(hashBuffer));

    const hashHex = hashArray
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");

    return hashHex;
}

// 3. PASSWORD VALIDATION

function validatePassword(password) {

    const hasMinimumLength = password.length >= 8;

    const hasNumber = /\d/.test(password);

    return hasMinimumLength && hasNumber;
}

// 4. REGISTRATION LOGIC

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("email").value.trim().toLowerCase();

        const password = document.getElementById("password").value;

        const confirmPassword = document.getElementById("confirmPassword").value;

        const errorMessage = document.getElementById("errorMessage");

        errorMessage.textContent = "";

        // Check empty fields

        if (!name || !email || !password || !confirmPassword) {

            errorMessage.textContent = "Please fill in all fields.";

            return;
        }

        // Validate password

        if (!validatePassword(password)) {

            errorMessage.textContent =
                "Password must contain at least 8 characters and 1 number.";

            return;
        }

        // Confirm password

        if (password !== confirmPassword) {

            errorMessage.textContent = "Passwords do not match.";

            return;
        }

        // Check duplicate email

        const users = getUsers();

        const existingUser = users.find(
            user => user.email === email
        );

        if (existingUser) {

            errorMessage.textContent =
                "An account with this email already exists.";

            return;
        }

        try {

            // Hash password before storing

            const hashedPassword = await hashPassword(password);

            // Create user object

            const newUser = {

                name: name,

                email: email,

                passwordHash: hashedPassword

            };

            // Save user in localStorage

            users.push(newUser);

            localStorage.setItem("users", JSON.stringify(users));

            alert("Registration successful! Please login.");

            window.location.href = "index.html";

        } catch (error) {

            errorMessage.textContent =
                "Registration failed. Please try again.";

            console.error(error);

        }

    });

}

// 5. LOGIN LOGIC

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();

        const password = document.getElementById("password").value;

        const errorMessage = document.getElementById("errorMessage");

        errorMessage.textContent = "";

        // Check empty fields

        if (!email || !password) {

            errorMessage.textContent =
                "Please enter your email and password.";

            return;
        }

        try {

            // Find registered user

            const users = getUsers();

            const enteredHash = await hashPassword(password);

            const user = users.find(
                user => user.email === email &&
                        user.passwordHash === enteredHash
            );

            // Check credentials

            if (!user) {

                errorMessage.textContent =
                    "Invalid email or password. Please try again.";

                return;
            }

            // Create login session

            const session = {

                name: user.name,

                email: user.email

            };

            sessionStorage.setItem(
                "currentUser",
                JSON.stringify(session)
            );

            // Redirect to dashboard

            window.location.href = "dashboard.html";

        } catch (error) {

            errorMessage.textContent =
                "Something went wrong. Please try again.";

            console.error(error);

        }

    });

}

// 6. SHOW / HIDE PASSWORD

const togglePassword = document.getElementById("togglePassword");

if (togglePassword) {

    togglePassword.addEventListener("click", function() {

        const passwordInput = document.getElementById("password");

        if (passwordInput.type === "password") {

            passwordInput.type = "text";

            togglePassword.textContent = "HIDE";

        } else {

            passwordInput.type = "password";

            togglePassword.textContent = "SHOW";

        }

    });

}

// ========================================
// 7. PROTECTED DASHBOARD
// ========================================

if (window.location.pathname.endsWith("dashboard.html")) {

    const currentSession = sessionStorage.getItem("currentUser");

    // Redirect if no active session

    if (!currentSession) {

        window.location.replace("index.html");

    } else {

        const user = JSON.parse(currentSession);

        // Display user information

        document.getElementById("welcomeName").textContent = user.name;

        document.getElementById("headerName").textContent = user.name;

        document.getElementById("userName").textContent = user.name;

        document.getElementById("userEmail").textContent = user.email;

        document.getElementById("userAvatar").textContent =
            user.name.charAt(0).toUpperCase();
        
        document.getElementById("largeAvatar").textContent =
            user.name.charAt(0).toUpperCase();

        document.getElementById("detailName").textContent = user.name;

        // Logout functionality

        const logoutButton = document.getElementById("logoutButton");

        logoutButton.addEventListener("click", function() {

            sessionStorage.removeItem("currentUser");

            window.location.replace("index.html");

        });

    }

}