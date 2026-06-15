"use strict";

/**
 * Process-level registry for beforeAllOnce hooks.
 * Ensures a named setup function runs at most once per process,
 * caching the result (success or failure) for subsequent callers.
 * @module before-all-once-registry
 */

var registry = new Map();

/**
 * Run `fn` only once for a given `name` across the entire process.
 * Returns a Promise that resolves if fn succeeded, or rejects with the
 * stored error if fn already failed (or fails on this invocation).
 *
 * @param {string} name - Unique key for the once-operation
 * @param {Function} fn - The function to run (sync, callback, or promise-returning)
 * @returns {Promise<void>}
 */
function runOnce(name, fn) {
  if (registry.has(name)) {
    var entry = registry.get(name);
    if (entry.state === "done") {
      return Promise.resolve();
    }
    if (entry.state === "error") {
      return Promise.reject(entry.error);
    }
    // state === 'running': wait for the in-flight execution
    return entry.promise;
  }

  var entry = { state: "running", promise: null, error: null };
  registry.set(name, entry);

  entry.promise = new Promise(function (resolve, reject) {
    var result;
    try {
      if (fn.length > 0) {
        // callback-style: fn(done)
        fn(function (err) {
          if (err) {
            entry.state = "error";
            entry.error = err;
            reject(err);
          } else {
            entry.state = "done";
            resolve();
          }
        });
        return;
      }
      result = fn();
    } catch (err) {
      entry.state = "error";
      entry.error = err;
      reject(err);
      return;
    }

    if (result && typeof result.then === "function") {
      result.then(
        function () {
          entry.state = "done";
          resolve();
        },
        function (err) {
          entry.state = "error";
          entry.error = err;
          reject(err);
        }
      );
    } else {
      entry.state = "done";
      resolve();
    }
  });

  return entry.promise;
}

/**
 * Clear the registry. Useful for testing or between runs.
 */
function reset() {
  registry.clear();
}

module.exports = { runOnce: runOnce, reset: reset };
