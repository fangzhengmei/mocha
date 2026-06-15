"use strict";

var fs = require("node:fs");
var path = require("node:path");

var logFile = path.join(__dirname, "boot-count.log");

// Clear log file at start
try {
  fs.unlinkSync(logFile);
} catch (e) {
  // ignore
}

function logBoot() {
  var count = 0;
  try {
    count = parseInt(fs.readFileSync(logFile, "utf8"), 10);
  } catch (e) {
    // ignore
  }
  count++;
  fs.writeFileSync(logFile, String(count));
}

describe("a", function () {
  beforeAllOnce("boot", function () {
    logBoot();
    if (process.env.BOOT_SHOULD_FAIL === "true") {
      throw new Error("boot failed intentionally");
    }
  });

  it("test a", function () {
    // test passes
  });
});

describe("b", function () {
  beforeAllOnce("boot", function () {
    logBoot();
    if (process.env.BOOT_SHOULD_FAIL === "true") {
      throw new Error("boot failed intentionally");
    }
  });

  it("test b", function () {
    // test passes
  });
});

describe("c", function () {
  beforeAllOnce("boot", function () {
    logBoot();
    if (process.env.BOOT_SHOULD_FAIL === "true") {
      throw new Error("boot failed intentionally");
    }
  });

  it("test c", function () {
    // test passes
  });
});
