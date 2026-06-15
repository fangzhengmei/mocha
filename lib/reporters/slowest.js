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
var path = require("node:path");
var inherits = require("../utils").inherits;
var constants = require("../runner").constants;
var EVENT_TEST_PASS = constants.EVENT_TEST_PASS;
var EVENT_TEST_FAIL = constants.EVENT_TEST_FAIL;
var EVENT_RUN_END = constants.EVENT_RUN_END;

/**
 * Expose `Slowest`.
 */

exports = module.exports = Slowest;

/**
 * Constructs a new `Slowest` reporter instance.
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

  var self = this;
  var tests = [];

  var reporterOptions =
    (options && (options.reporterOption || options.reporterOptions)) || {};
  var topN = parseInt(reporterOptions.topN, 10);
  if (isNaN(topN) || topN < 1) {
    topN = 20;
  }

  runner.on(EVENT_TEST_PASS, function (test) {
    tests.push(test);
  });

  runner.on(EVENT_TEST_FAIL, function (test) {
    tests.push(test);
  });

  runner.once(EVENT_RUN_END, function () {
    tests.sort(function (a, b) {
      return (b.duration || 0) - (a.duration || 0);
    });

    var sliced = tests.slice(0, topN);
    var results = sliced.map(function (test) {
      return {
        title: test.title,
        fullTitle: test.fullTitle(),
        duration: test.duration || 0,
        file: test.file,
      };
    });

    var count = results.length;
    process.stdout.write("\n  Slowest " + count + " tests:\n\n");
    results.forEach(function (entry, i) {
      process.stdout.write(
        "  " + (i + 1) + ") " + entry.duration + "ms  " + entry.fullTitle + "\n",
      );
    });
    process.stdout.write("\n");

    var outputPath = path.join(process.cwd(), "slowest.json");
    try {
      fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
    } catch (err) {
      console.error(
        Base.symbols.err +
          ' [mocha] writing output to "' +
          outputPath +
          '" failed: ' +
          err.message +
          "\n",
      );
    }
  });
}

inherits(Slowest, Base);

Slowest.description = "top N slowest tests (writes slowest.json)";
