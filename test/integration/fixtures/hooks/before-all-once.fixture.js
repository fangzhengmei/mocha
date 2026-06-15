"use strict";

var callCount = 0;
var shouldThrow = process.env.BEFORE_ALL_ONCE_THROW === "true";

function boot() {
  callCount++;
  console.log("boot called " + callCount);
  if (shouldThrow) {
    throw new Error("boot failure");
  }
}

describe("suite A", function () {
  beforeAllOnce("boot", boot);
  it("test A", function () {
    console.log("test A ran");
  });
});

describe("suite B", function () {
  beforeAllOnce("boot", boot);
  it("test B", function () {
    console.log("test B ran");
  });
});

describe("suite C", function () {
  beforeAllOnce("boot", boot);
  it("test C", function () {
    console.log("test C ran");
  });
});
