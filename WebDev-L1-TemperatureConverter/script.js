"use strict";

const ABSOLUTE_ZERO = {
  celsius: { min: -273.15, symbol: "°C", name: "Celsius" },
  fahrenheit: { min: -459.67, symbol: "°F", name: "Fahrenheit" },
  kelvin: { min: 0, symbol: "K", name: "Kelvin" },
};

const NUMERIC_PATTERN = /^[+-]?(\d+\.?\d*|\.\d+)$/;

const converterForm = document.getElementById("converter-form");
const tempInput = document.getElementById("temp-input");
const errorMessageEl = document.getElementById("error-message");
const resultArea = document.getElementById("result-area");
const inputSummaryEl = document.getElementById("input-summary");
const resultsGridEl = document.getElementById("results-grid");

/**
 * Formats a numeric temperature to at most 2 decimal places without trailing zeros.
 * Normalizes -0 to 0.
 * @param {number} value
 * @returns {string}
 */
function formatTemperature(value) {
  const rounded = Number(value.toFixed(2));
  const normalized = Object.is(rounded, -0) ? 0 : rounded;
  return normalized.toString();
}

/**
 * Validates raw user input and checks against physical absolute zero bounds.
 * @param {string} rawValue
 * @param {"celsius" | "fahrenheit" | "kelvin"} unit
 * @returns {{ valid: true, value: number } | { valid: false, message: string }}
 */
function validateTemperatureInput(rawValue, unit) {
  const trimmed = rawValue.trim();

  if (trimmed === "") {
    return {
      valid: false,
      message: "Please enter a temperature value before converting.",
    };
  }

  if (!NUMERIC_PATTERN.test(trimmed)) {
    return {
      valid: false,
      message: "Invalid input. Please enter a valid numeric value (e.g., 25, -40, or 98.6).",
    };
  }

  const numericValue = Number(trimmed);
  if (!Number.isFinite(numericValue)) {
    return {
      valid: false,
      message: "The entered number is out of range. Please enter a finite numeric value.",
    };
  }

  const unitInfo = ABSOLUTE_ZERO[unit];
  if (numericValue < unitInfo.min) {
    return {
      valid: false,
      message: `Temperature cannot be below absolute zero (${unitInfo.min} ${unitInfo.symbol} for ${unitInfo.name}).`,
    };
  }

  return { valid: true, value: numericValue };
}

/**
 * Converts a validated temperature into Celsius, Fahrenheit, and Kelvin.
 * @param {number} value
 * @param {"celsius" | "fahrenheit" | "kelvin"} fromUnit
 * @returns {{ celsius: number, fahrenheit: number, kelvin: number }}
 */
function convertTemperature(value, fromUnit) {
  let celsius;

  if (fromUnit === "celsius") {
    celsius = value;
  } else if (fromUnit === "fahrenheit") {
    celsius = ((value - 32) * 5) / 9;
  } else {
    celsius = value - 273.15;
  }

  return {
    celsius,
    fahrenheit: (celsius * 9) / 5 + 32,
    kelvin: celsius + 273.15,
  };
}

/**
 * Displays an error message and hides stale conversion results.
 * @param {string} message
 */
function showError(message) {
  errorMessageEl.textContent = message;
  errorMessageEl.hidden = false;
  tempInput.classList.add("input-error");
  tempInput.setAttribute("aria-invalid", "true");
  resultArea.hidden = true;
  resultsGridEl.replaceChildren();
}

/**
 * Clears active validation errors.
 */
function clearError() {
  errorMessageEl.textContent = "";
  errorMessageEl.hidden = true;
  tempInput.classList.remove("input-error");
  tempInput.removeAttribute("aria-invalid");
}

/**
 * Renders conversion cards for the two target units.
 * @param {number} inputValue
 * @param {"celsius" | "fahrenheit" | "kelvin"} fromUnit
 * @param {{ celsius: number, fahrenheit: number, kelvin: number }} converted
 */
function renderResults(inputValue, fromUnit, converted) {
  const sourceMeta = ABSOLUTE_ZERO[fromUnit];
  inputSummaryEl.textContent = `${formatTemperature(inputValue)} ${sourceMeta.symbol} equals:`;

  const targetUnits = Object.keys(ABSOLUTE_ZERO).filter((unit) => unit !== fromUnit);
  const cards = targetUnits.map((unit) => {
    const meta = ABSOLUTE_ZERO[unit];

    const card = document.createElement("div");
    card.className = "result-card";

    const unitLabel = document.createElement("span");
    unitLabel.className = "result-unit";
    unitLabel.textContent = `${meta.name} (${meta.symbol})`;

    const valueEl = document.createElement("strong");
    valueEl.className = "result-value";
    valueEl.textContent = `${formatTemperature(converted[unit])} ${meta.symbol}`;

    card.append(unitLabel, valueEl);
    return card;
  });

  resultsGridEl.replaceChildren(...cards);
  resultArea.hidden = false;
}

converterForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const selectedUnitEl = converterForm.querySelector('input[name="unit"]:checked');
  const selectedUnit = selectedUnitEl ? selectedUnitEl.value : "celsius";
  const validation = validateTemperatureInput(tempInput.value, selectedUnit);

  if (!validation.valid) {
    showError(validation.message);
    return;
  }

  clearError();
  const converted = convertTemperature(validation.value, selectedUnit);
  renderResults(validation.value, selectedUnit, converted);
});

tempInput.addEventListener("input", () => {
  if (!errorMessageEl.hidden) {
    clearError();
  }
});
