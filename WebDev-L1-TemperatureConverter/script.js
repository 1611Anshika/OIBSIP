
// ---------- SELECT HTML ELEMENTS ----------

const temperatureInput = document.getElementById("temperature");
const unitButtons = document.querySelectorAll(".unit-option");
const convertBtn = document.getElementById("convertBtn");
const errorMessage = document.getElementById("errorMessage");

const celsiusResult = document.getElementById("celsiusResult");
const fahrenheitResult = document.getElementById("fahrenheitResult");
const kelvinResult = document.getElementById("kelvinResult");

// ---------- STORE SELECTED UNIT ----------

let selectedUnit = "Celsius";

// ---------- UNIT SELECTION ----------

unitButtons.forEach(button => {

    button.addEventListener("click", function() {

        // Remove active class from all buttons
        unitButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        // Highlight selected button
        this.classList.add("active");

        // Store selected unit
        selectedUnit = this.dataset.unit;

        // Clear previous error
        errorMessage.textContent = "";

    });

});

// ---------- FORMAT RESULT ----------

function formatResult(value) {

    return Number(value.toFixed(2)).toString();

}

// ---------- TEMPERATURE CONVERSION ----------

function convertTemperature() {

    const inputValue = temperatureInput.value.trim();

    // Check empty input
    if (inputValue === "") {

        errorMessage.textContent =
            "Please enter a temperature value.";

        return;
    }

    // Validate numeric input, including decimals and negative values
    const numberPattern = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;

    if (!numberPattern.test(inputValue) ||
        !Number.isFinite(Number(inputValue))) {

        errorMessage.textContent =
            "Invalid input! Please enter a valid numeric temperature.";

        return;
    }

    const temperature = Number(inputValue);

    let celsius;

    // Convert input into Celsius first
    if (selectedUnit === "Celsius") {

        celsius = temperature;

    } else if (selectedUnit === "Fahrenheit") {

        celsius = (temperature - 32) * 5 / 9;

    } else if (selectedUnit === "Kelvin") {

        celsius = temperature - 273.15;

    }

    // Check absolute zero condition
    if (celsius < -273.15) {

        errorMessage.textContent =
            "Temperature cannot be below absolute zero (-273.15°C).";

        return;
    }

    // Calculate all three output units
    const fahrenheit = (celsius * 9 / 5) + 32;
    const kelvin = celsius + 273.15;

    // Display results
    celsiusResult.textContent =
        formatResult(celsius) + " °C";

    fahrenheitResult.textContent =
        formatResult(fahrenheit) + " °F";

    kelvinResult.textContent =
        formatResult(kelvin) + " K";

    // Clear error message after successful conversion
    errorMessage.textContent = "";

}

// ---------- BUTTON CLICK EVENT ----------

convertBtn.addEventListener("click", convertTemperature);

// ---------- ENTER KEY SUPPORT ----------

temperatureInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        convertTemperature();
    }

});

// ---------- REAL-TIME ERROR CLEARING ----------

temperatureInput.addEventListener("input", function() {

    errorMessage.textContent = "";

});

// ---------- LIGHT / DARK THEME SWITCHER ----------

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

// Load previously selected theme
const savedTheme = localStorage.getItem("temperaTheme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeIcon.textContent = "☾";
    themeToggle.setAttribute("aria-label", "Switch to dark theme");
} else {
    themeIcon.textContent = "☀";
    themeToggle.setAttribute("aria-label", "Switch to light theme");
}

// Toggle theme when button is clicked
themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("light-theme");

    const isLight =
        document.body.classList.contains("light-theme");

    if (isLight) {
        themeIcon.textContent = "☾";
        localStorage.setItem("temperaTheme", "light");
        themeToggle.setAttribute("aria-label", "Switch to dark theme");
    } else {
        themeIcon.textContent = "☀";
        localStorage.setItem("temperaTheme", "dark");
        themeToggle.setAttribute("aria-label", "Switch to light theme");
    }

});