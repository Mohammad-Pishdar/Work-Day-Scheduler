"use strict";

const STORAGE_KEY = "timeBlockNotes";
const WORK_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17];

function getTimeState(hour, currentHour) {
  if (hour < currentHour) return "past";
  if (hour === currentHour) return "present";
  return "future";
}

function readNotes(storage) {
  let serialized;
  try {
    serialized = storage.getItem(STORAGE_KEY);
  } catch {
    throw new Error("Your saved schedule could not be accessed in this browser.");
  }

  if (serialized === null) return [];

  let notes;
  try {
    notes = JSON.parse(serialized);
  } catch {
    throw new Error("Your saved schedule could not be read. Existing data was left unchanged.");
  }

  if (!Array.isArray(notes) || notes.some((note) =>
    !note || !["string", "number"].includes(typeof note.id) ||
    !/^[0-8]$/.test(String(note.id)) ||
    Number(note.id) < 0 || Number(note.id) >= WORK_HOURS.length ||
    typeof note.value !== "string"
  )) {
    throw new Error("Your saved schedule has an unsupported format. Existing data was left unchanged.");
  }

  return notes;
}

function saveNote(storage, notes, slot, value) {
  const updatedNotes = notes.filter((note) => Number(note.id) !== slot);
  updatedNotes.push({ value, id: String(slot) });

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
  } catch {
    throw new Error("Your schedule could not be saved. Check this browser’s storage settings.");
  }

  return updatedNotes;
}

function initializeScheduler(document, storage, now) {
  const status = document.getElementById("save-status");
  const blocks = document.querySelectorAll(".time-block");

  document.getElementById("current-day").textContent = new Intl.DateTimeFormat(
    undefined,
    { weekday: "long", month: "long", day: "numeric", year: "numeric" }
  ).format(now);

  for (const block of blocks) {
    const hour = Number(block.dataset.hour);
    const state = getTimeState(hour, now.getHours());
    block.classList.add(state);
    block.querySelector(".time-state").textContent = state === "present" ? "Now" : state;
  }

  let notes;
  try {
    notes = readNotes(storage);
    for (const note of notes) {
      document.getElementById(`event-${Number(note.id)}`).value = note.value;
    }
  } catch (error) {
    status.textContent = error.message;
    status.classList.add("error");
    for (const button of document.querySelectorAll(".save-button")) {
      button.disabled = true;
    }
    return;
  }

  for (const button of document.querySelectorAll(".save-button")) {
    button.addEventListener("click", () => {
      const slot = Number(button.dataset.slot);
      const input = document.getElementById(`event-${slot}`);
      try {
        notes = saveNote(storage, notes, slot, input.value);
        status.textContent = `Saved ${WORK_HOURS[slot] % 12 || 12} ${WORK_HOURS[slot] < 12 ? "AM" : "PM"}.`;
        status.classList.remove("error");
      } catch (error) {
        status.textContent = error.message;
        status.classList.add("error");
      }
    });
  }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getTimeState, readNotes, saveNote, WORK_HOURS };
}

if (typeof document !== "undefined") {
  const status = document.getElementById("save-status");
  try {
    initializeScheduler(document, window.localStorage, new Date());
  } catch {
    status.textContent = "The scheduler could not start because browser storage is unavailable.";
    status.classList.add("error");
  }
}
