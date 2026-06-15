"use strict";

/**
 * @typedef {import('../runner.js')} Runner
 */

/**
 * @module Slowest
 */
/**
 * Module dependencies.
 */

var Base = require("./base");
var fs = require("node:fs");
var constants = require("../runner").constants;
var EVENT_TEST_END = constants.EVENT_TEST_END;
var EVENT_RUN_END = constants.EVENT_RUN_END;

/**
 * Expose `Slowest`.
 */

exports = module.exports = Slowest;

/**
 * Constructs a new `Slowest` reporter that outputs the top N slowest tests.
 *
 * @public
 * @class Slowest
 * @memberof Mocha.reporters
 * @extends Mocha.reporters.Base
 * @param {Runner} runner - Instance triggers reporter actions.
 * @param {Object} [options] - runner options
 */
function Slowest(runner, options) {
  Base.call(this, runner, options);

  var tests = [];
  var topN = 20;

  if (options && options.reporterOption && options.reporterOption.topN) {
    var parsed = parseInt(options.reporterOption.topN, 10);
    if (!isNaN(parsed) && parsed > 0) {
      topN = parsed;
    }
  }

  runner.on(EVENT_TEST_END, function (test) {
    tests.push(test);
  });

  runner.once(EVENT_RUN_END, function () {
    var sorted = tests
      .filter(function (t) {
        return typeof t.duration === "number";
      })
      .sort(function (a, b) {
        return b.duration - a.duration;
      })
      .slice(0, topN);

    // Print to stdout
    process.stdout.write("\n  Top " + sorted.length + " slowest tests:\n\n");

    sorted.forEach(function (test, i) {
      var rank = String(i + 1);
      // Pad rank for alignment
      while (rank.length < String(sorted.length).length) {
        rank = " " + rank;
      }
      process.stdout.write(
        "  " + rank + ") " + test.duration + "ms  " + test.fullTitle() + "\n",
      );
    });

    process.stdout.write("\n");

    // Write slowest.json to cwd
    var json = JSON.stringify(
      sorted.map(function (test) {
        return {
          title: test.title,
          fullTitle: test.fullTitle(),
          file: test.file,
          duration: test.duration,
        };
      }),
      null,
      2,
    );

    try {
      fs.writeFileSync("slowest.json", json + "\n");
    } catch (err) {
      console.error(
        Base.symbols.err +
          " [mocha] writing slowest.json failed: " +
          err.message +
          "\n",
      );
    }
  });
}

/**
 * Inherit from `Base.prototype`.
 */
require("../utils").inherits(Slowest, Base);

Slowest.description = "list the top N slowest tests";
