"use strict";

const SUBJECT_INPUT_IDS = ["english", "mathematics", "science", "social-studies", "computer"];
const PASS_MARK = 40;

/** Add up the five subject marks and choose a grade using the average percentage. */
function calculateResult(marks) {
  if (!Array.isArray(marks) || marks.length !== SUBJECT_INPUT_IDS.length) {
    throw new Error("Enter a mark for all five subjects.");
  }

  if (marks.some((mark) => !Number.isFinite(mark) || mark < 0 || mark > 100)) {
    throw new Error("Each subject mark must be a number from 0 to 100.");
  }

  const total = marks.reduce((sum, mark) => sum + mark, 0);
  const percentage = total / 5;
  let grade;

  if (percentage >= 90) grade = "A+";
  else if (percentage >= 80) grade = "A";
  else if (percentage >= 70) grade = "B";
  else if (percentage >= 60) grade = "C";
  else if (percentage >= PASS_MARK) grade = "D";
  else grade = "Fail";

  return { total, percentage, grade, status: percentage >= PASS_MARK ? "Pass" : "Fail" };
}

if (typeof document !== "undefined") {
  const form = document.querySelector("#marks-form");
  const errorMessage = document.querySelector("#form-error");
  const emptyResult = document.querySelector("#empty-result");
  const calculatedResult = document.querySelector("#calculated-result");
  const statusChip = document.querySelector("#status-chip");
  const progressTrack = document.querySelector("#progress-track");

  function formatNumber(value) {
    return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  }

  function clearResult() {
    emptyResult.hidden = false;
    calculatedResult.hidden = true;
    errorMessage.textContent = "";
    for (const input of form.querySelectorAll("input")) {
      input.removeAttribute("aria-invalid");
    }
    progressTrack.setAttribute("aria-valuenow", "0");
    document.querySelector("#progress-bar").style.width = "0%";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    errorMessage.textContent = "";
    for (const input of form.querySelectorAll("input")) input.removeAttribute("aria-invalid");

    const nameInput = document.querySelector("#student-name");
    const classInput = document.querySelector("#student-class");
    const markInputs = SUBJECT_INPUT_IDS.map((id) => document.getElementById(id));
    const firstInvalid = [nameInput, classInput, ...markInputs].find((input) => !input.validity.valid || !input.value.trim());

    if (firstInvalid) {
      const label = firstInvalid.labels?.[0]?.textContent.trim() || "This field";
      errorMessage.textContent = !firstInvalid.value.trim()
        ? `Please enter ${label.toLowerCase()}.`
        : `Please enter a valid value for ${label.toLowerCase()} (marks must be between 0 and 100).`;
      firstInvalid.setAttribute("aria-invalid", "true");
      firstInvalid.focus();
      return;
    }

    const marks = markInputs.map((input) => Number(input.value));
    let result;
    try {
      result = calculateResult(marks);
    } catch (error) {
      errorMessage.textContent = error.message;
      return;
    }

    document.querySelector("#student-greeting").textContent = `A little report for ${nameInput.value.trim()}`;
    document.querySelector("#grade-value").textContent = result.grade;
    document.querySelector("#total-value").textContent = formatNumber(result.total);
    document.querySelector("#percentage-value").textContent = formatNumber(result.percentage);
    document.querySelector("#status-value").textContent = result.status;
    statusChip.classList.toggle("is-fail", result.status === "Fail");
    progressTrack.setAttribute("aria-valuenow", String(result.percentage));
    document.querySelector("#progress-bar").style.width = `${result.percentage}%`;
    document.querySelector("#result-message").textContent = result.status === "Pass"
      ? "Keep showing up and doing your best. Every step forward counts!"
      : "This result is a starting point. Keep practising and ask your teacher for support.";
    document.querySelector("#class-caption").textContent = `Class: ${classInput.value.trim()}`;
    emptyResult.hidden = true;
    calculatedResult.hidden = false;
  });

  form.addEventListener("reset", () => {
    requestAnimationFrame(clearResult);
  });

  for (const input of form.querySelectorAll("input")) {
    input.addEventListener("input", () => {
      input.removeAttribute("aria-invalid");
      errorMessage.textContent = "";
    });
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateResult, PASS_MARK };
}
