
/* ==========================================
   CALCORA - SMART CALCULATOR
   Calculator + Theme + History + Copy
========================================== */


// ---------- SELECT HTML ELEMENTS ----------

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const keypad = document.getElementById("keypad");

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

const copyBtn = document.getElementById("copyBtn");
const copyFeedback = document.getElementById("copyFeedback");

const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");


// ---------- CALCULATOR VARIABLES ----------

let expression = "";
let justCalculated = false;
let errorState = false;
let currentResult = null;


// ---------- LOAD SAVED THEME ----------

const savedTheme = localStorage.getItem("calcoraTheme");

if (savedTheme === "light") {
    document.body.classList.add("light-theme");
    themeIcon.textContent = "☾";
    themeToggle.setAttribute("aria-label", "Switch to dark theme");
} else {
    themeIcon.textContent = "☀";
    themeToggle.setAttribute("aria-label", "Switch to light theme");
}


// ---------- THEME SWITCHER ----------

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("light-theme");

    const isLight =
        document.body.classList.contains("light-theme");

    if (isLight) {

        themeIcon.textContent = "☾";
        localStorage.setItem("calcoraTheme", "light");
        themeToggle.setAttribute("aria-label", "Switch to dark theme");

    } else {

        themeIcon.textContent = "☀";
        localStorage.setItem("calcoraTheme", "dark");
        themeToggle.setAttribute("aria-label", "Switch to light theme");

    }

});


// ---------- FORMAT EXPRESSION ----------

function formatExpression(value) {

    return value
        .replace(/\*/g, " × ")
        .replace(/\//g, " ÷ ")
        .replace(/\+/g, " + ")
        .replace(/-/g, " − ");

}


// ---------- FORMAT RESULT ----------

function formatNumber(number) {

    if (!Number.isFinite(number)) {
        throw new Error("Invalid result");
    }

    const rounded = Number(number.toPrecision(12));

    return rounded.toLocaleString("en-US", {
        maximumFractionDigits: 10,
        useGrouping: true
    });

}


// ---------- UPDATE DISPLAY ----------

function updateDisplay() {

    expressionDisplay.textContent =
        expression ? formatExpression(expression) : "0";

    if (!expression) {

        resultDisplay.textContent = "0";
        currentResult = null;
        return;

    }

    try {

        const answer = calculateExpression(expression);

        currentResult = answer;

        resultDisplay.textContent = formatNumber(answer);

    } catch (error) {

        currentResult = null;
        resultDisplay.textContent = " ";

    }

}


// ---------- CLEAR CALCULATOR ----------

function clearCalculator() {

    expression = "";
    justCalculated = false;
    errorState = false;
    currentResult = null;

    expressionDisplay.textContent = "0";
    resultDisplay.textContent = "0";

    copyFeedback.textContent = "";

}


// ---------- DELETE LAST CHARACTER ----------

function deleteLastCharacter() {

    if (errorState) {
        clearCalculator();
        return;
    }

    expression = expression.slice(0, -1);

    justCalculated = false;

    updateDisplay();

}


// ---------- GET CURRENT NUMBER ----------

function getCurrentNumber() {

    const parts = expression.split(/[+\-*/%]/);

    return parts[parts.length - 1];

}


// ---------- ADD NUMBERS ----------

function addNumber(value) {

    if (errorState) {
        clearCalculator();
    }

    if (justCalculated) {

        expression = "";
        justCalculated = false;

    }

    const currentNumber = getCurrentNumber();

    if (value === "." && currentNumber.includes(".")) {
        return;
    }

    if (value === "." && currentNumber === "") {
        expression += "0";
    }

    if (expression.length >= 30) {
        return;
    }

    expression += value;

    copyFeedback.textContent = "";

    updateDisplay();

}


// ---------- ADD OPERATORS ----------

function addOperator(operator) {

    if (errorState) {
        return;
    }

    if (expression === "") {

        if (operator === "-") {
            expression = "-";
            updateDisplay();
        }

        return;

    }

    if (justCalculated) {
        justCalculated = false;
    }

    const lastCharacter = expression.slice(-1);

    if ("+-*/".includes(lastCharacter)) {

        if (expression.length === 1 && lastCharacter === "-") {
            return;
        }

        expression = expression.slice(0, -1) + operator;

    } else if (lastCharacter === ".") {

        return;

    } else {

        expression += operator;

    }

    updateDisplay();

}


// ---------- SAFE EXPRESSION EVALUATOR ----------

function calculateExpression(input) {

    const tokens = input.match(
        /\d*\.?\d+(?:[eE][+-]?\d+)?|[+\-*/%]/g
    );

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    let position = 0;


    // Addition and subtraction

    function parseExpression() {

        let value = parseTerm();

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {

            const operator = tokens[position++];

            const nextValue = parseTerm();

            if (operator === "+") {
                value += nextValue;
            } else {
                value -= nextValue;
            }

        }

        return value;

    }


    // Multiplication and division

    function parseTerm() {

        let value = parseFactor();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {

            const operator = tokens[position++];

            const nextValue = parseFactor();

            if (operator === "*") {

                value *= nextValue;

            } else {

                if (nextValue === 0) {
                    throw new Error("Division by zero");
                }

                value /= nextValue;

            }

        }

        return value;

    }


    // Numbers, negative values and percentages

    function parseFactor() {

        let sign = 1;

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {

            if (tokens[position] === "-") {
                sign *= -1;
            }

            position++;

        }

        const token = tokens[position];

        if (!token || !/^\d/.test(token)) {
            throw new Error("Invalid number");
        }

        let value = Number(tokens[position++]);

        if (!Number.isFinite(value)) {
            throw new Error("Invalid number");
        }

        if (tokens[position] === "%") {

            value /= 100;
            position++;

        }

        return sign * value;

    }


    const result = parseExpression();

    if (position !== tokens.length) {
        throw new Error("Invalid expression");
    }

    if (!Number.isFinite(result)) {
        throw new Error("Invalid result");
    }

    return result;

}


// ---------- SHOW ERROR ----------

function showError(message) {

    expressionDisplay.textContent = "Calculation Error";
    resultDisplay.textContent = message;

    expression = "";
    currentResult = null;
    errorState = true;
    justCalculated = false;

    copyFeedback.textContent = "";

}


// ---------- CALCULATE FINAL RESULT ----------

function calculateResult() {

    if (!expression || errorState) {
        return;
    }

    try {

        const originalExpression = expression;

        const answer = calculateExpression(expression);

        const rawAnswer = String(
            Number(answer.toPrecision(12))
        );

        expressionDisplay.textContent =
            formatExpression(originalExpression) + " =";

        resultDisplay.textContent = formatNumber(answer);

        currentResult = answer;

        // Save calculation in history
        addToHistory(originalExpression, rawAnswer);

        // Store result for further calculations
        expression = rawAnswer;

        justCalculated = true;

        copyFeedback.textContent = "";

    } catch (error) {

        if (error.message === "Division by zero") {

            showError("Cannot divide by zero!");

        } else {

            showError("Invalid expression!");

        }

    }

}


// ==========================================
// CALCULATION HISTORY
// ==========================================


// ---------- LOAD SAVED HISTORY ----------

let history = [];

try {

    const savedHistory = JSON.parse(
        localStorage.getItem("calcoraHistory") || "[]"
    );

    if (Array.isArray(savedHistory)) {

        history = savedHistory.filter(item =>
            item &&
            typeof item.expression === "string" &&
            typeof item.result === "string" &&
            Number.isFinite(Number(item.result))
        ).slice(0, 10);

    }

} catch (error) {

    history = [];

}


// ---------- SAVE HISTORY ----------

function saveHistory() {

    localStorage.setItem(
        "calcoraHistory",
        JSON.stringify(history)
    );

}


// ---------- ADD CALCULATION TO HISTORY ----------

function addToHistory(originalExpression, answer) {

    const item = {
        expression: originalExpression,
        result: answer
    };

    history.unshift(item);

    // Keep only the latest 10 calculations
    history = history.slice(0, 10);

    saveHistory();

    displayHistory();

}


// ---------- DISPLAY HISTORY ----------

function displayHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {

        historyList.innerHTML = `
            <div class="empty-history">
                <span>↻</span>
                <p>Your calculations will appear here.</p>
            </div>
        `;

        return;

    }

    history.forEach((item, index) => {

        const historyItem = document.createElement("button");

        historyItem.type = "button";
        historyItem.className = "history-item";

        historyItem.setAttribute(
            "aria-label",
            `Reuse result ${formatNumber(Number(item.result))}`
        );

        const calculation = document.createElement("span");
        calculation.className = "history-calculation";
        calculation.textContent = formatExpression(item.expression) + " =";

        const answer = document.createElement("span");
        answer.className = "history-answer";
        answer.textContent = formatNumber(Number(item.result));

        historyItem.append(calculation, answer);

        historyItem.addEventListener("click", function() {

            // Reuse the selected calculation result
            expression = item.result;

            justCalculated = true;
            errorState = false;

            updateDisplay();

            expressionDisplay.textContent =
                formatExpression(item.expression) + " =";

            copyFeedback.textContent = "";

        });

        historyList.appendChild(historyItem);

    });

}


// ---------- CLEAR HISTORY ----------

clearHistoryBtn.addEventListener("click", function() {

    history = [];

    saveHistory();

    displayHistory();

});


// ==========================================
// COPY RESULT FEATURE
// ==========================================


// ---------- COPY RESULT TO CLIPBOARD ----------

copyBtn.addEventListener("click", async function() {

    if (currentResult === null || errorState) {

        copyFeedback.textContent =
            "No result available to copy.";

        return;

    }

    try {

        await navigator.clipboard.writeText(
            String(Number(currentResult.toPrecision(12)))
        );

        copyFeedback.textContent = "✓ Result copied successfully!";

        setTimeout(() => {
            copyFeedback.textContent = "";
        }, 2000);

    } catch (error) {

        copyFeedback.textContent =
            "Unable to copy. Please try again.";

    }

});


// ==========================================
// BUTTON EVENT LISTENERS
// ==========================================

keypad.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const value = button.dataset.value;
    const action = button.dataset.action;

    if (action === "clear") {

        clearCalculator();

    } else if (action === "delete") {

        deleteLastCharacter();

    } else if (action === "calculate") {

        calculateResult();

    } else if (value !== undefined) {

        if ("+-*/".includes(value)) {

            addOperator(value);

        } else if (value === "%") {

            if (
                expression &&
                /[\d%]$/.test(expression) &&
                !errorState &&
                !justCalculated
            ) {

                expression += "%";
                updateDisplay();

            }

        } else {

            addNumber(value);

        }

    }

});


// ==========================================
// KEYBOARD SUPPORT
// ==========================================

document.addEventListener("keydown", function(event) {

    const key = event.key;

    if (/^[0-9.]$/.test(key)) {

        addNumber(key);

    } else if ("+-*/".includes(key)) {

        addOperator(key);

    } else if (key === "%") {

        if (
            expression &&
            /[\d%]$/.test(expression) &&
            !errorState &&
            !justCalculated
        ) {

            expression += "%";
            updateDisplay();

        }

    } else if (key === "Enter" || key === "=") {

        event.preventDefault();
        calculateResult();

    } else if (key === "Backspace") {

        deleteLastCharacter();

    } else if (key === "Escape" || key === "Delete") {

        clearCalculator();

    }

});


// ---------- INITIALIZE HISTORY ----------

displayHistory();
