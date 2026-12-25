// localStorage can be blocked, full or hold broken text, so nothing here throws.

/** Returns the saved value, or null when there is none or it can't be read. */
export function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

/** Returns true when the value was saved. */
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Returns the saved text as it is, for telling "nothing saved" from "damaged". */
export function loadText(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
