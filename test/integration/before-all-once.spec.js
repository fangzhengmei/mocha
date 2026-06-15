"use strict";

var runMochaJSON = require("./helpers").runMochaJSON;
var fs = require("node:fs");
var path = require("node:path");

var logFile = path.join(__dirname, "fixtures", "boot-count.log");

describe("beforeAllOnce", function () {
  beforeEach(function () {
    // Clean up log file before each test
    try {
      fs.unlinkSync(logFile);
    } catch (e) {
      // ignore
    }
  });

  afterEach(function () {
    // Clean up log file after each test
    try {
      fs.unlinkSync(logFile);
    } catch (e) {
      // ignore
    }
  });

  describe("when hook succeeds", function () {
    it("should run the hook only once across all suites", function (done) {
      runMochaJSON("before-all-once.fixture.js", [], function (err, res) {
        if (err) {
          return done(err);
        }

        // All 3 tests should pass
        if (res.stats.passes !== 3) {
          return done(
            new Error(
              "Expected 3 passing tests, got " + res.stats.passes
            )
          );
        }

        // No tests should be pending
        if (res.stats.pending !== 0) {
          return done(
            new Error(
              "Expected 0 pending tests, got " + res.stats.pending
            )
          );
        }

        // No tests should fail
        if (res.stats.failures !== 0) {
          return done(
            new Error(
              "Expected 0 failing tests, got " + res.stats.failures
            )
          );
        }

        // Verify boot was called exactly once
        var bootCount = 0;
        try {
          bootCount = parseInt(fs.readFileSync(logFile, "utf8"), 10);
        } catch (e) {
          return done(new Error("Boot count log file not found"));
        }

        if (bootCount !== 1) {
          return done(
            new Error(
              "Expected boot to be called 1 time, but was called " +
                bootCount +
                " times"
            )
          );
        }

        done();
      });
    });
  });

  describe("when hook fails", function () {
    it("should skip all suites that depend on the failed hook", function (done) {
      var env = { BOOT_SHOULD_FAIL: "true" };
      runMochaJSON(
        "before-all-once.fixture.js",
        [],
        function (err, res) {
          if (err) {
            return done(err);
          }

          // All 3 tests should be pending (skipped)
          if (res.stats.pending !== 3) {
            return done(
              new Error(
                "Expected 3 pending tests, got " + res.stats.pending
              )
            );
          }

          // No tests should pass
          if (res.stats.passes !== 0) {
            return done(
              new Error(
                "Expected 0 passing tests, got " + res.stats.passes
              )
            );
          }

          // Verify boot was called exactly once (even though it failed)
          var bootCount = 0;
          try {
            bootCount = parseInt(fs.readFileSync(logFile, "utf8"), 10);
          } catch (e) {
            return done(new Error("Boot count log file not found"));
          }

          if (bootCount !== 1) {
            return done(
              new Error(
                "Expected boot to be called 1 time, but was called " +
                  bootCount +
                  " times"
              )
            );
          }

          done();
        },
        { env: Object.assign({}, process.env, env) }
      );
    });
  });
});
