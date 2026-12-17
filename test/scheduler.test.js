"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const { getTimeState, readNotes, saveNote, WORK_HOURS } = require("../script.js");

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem(key) {
      assert.equal(key, "timeBlockNotes");
      return value;
    },
    setItem(key, nextValue) {
      assert.equal(key, "timeBlockNotes");
      value = nextValue;
    },
    value() {
      return value;
    }
  };
}

test("classifies noon and afternoon hours using 24-hour time", () => {
  assert.equal(getTimeState(11, 12), "past");
  assert.equal(getTimeState(12, 12), "present");
  assert.equal(getTimeState(13, 12), "future");
  assert.equal(getTimeState(17, 17), "present");
  assert.equal(WORK_HOURS.length, 9);
});

test("loads the existing local-storage array without changing its shape", () => {
  const legacyNotes = [
    { value: "Prepare report", id: "0" },
    { value: "Lunch meeting", id: "3" }
  ];
  const storage = createStorage(JSON.stringify(legacyNotes));

  assert.deepEqual(readNotes(storage), legacyNotes);
  assert.equal(storage.value(), JSON.stringify(legacyNotes));
});

test("updates a saved hour in place while preserving other schedule entries", () => {
  const storage = createStorage(JSON.stringify([
    { value: "Old note", id: "0" },
    { value: "Keep this", id: "1" },
    { value: "Duplicate", id: "0" }
  ]));
  const updated = saveNote(storage, readNotes(storage), 0, "New note");

  assert.deepEqual(updated, [
    { value: "Keep this", id: "1" },
    { value: "New note", id: "0" }
  ]);
  assert.deepEqual(JSON.parse(storage.value()), updated);
});

test("rejects malformed or unsupported saved data without overwriting it", () => {
  const storage = createStorage("{not valid json");
  const original = storage.value();

  assert.throws(() => readNotes(storage), /could not be read/);
  assert.equal(storage.value(), original);

  const unsupportedStorage = createStorage(JSON.stringify([{ value: 42, id: "0" }]));
  assert.throws(() => readNotes(unsupportedStorage), /unsupported format/);
});
