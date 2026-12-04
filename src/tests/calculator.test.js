const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { describe, it } = require("node:test");

const calculate = require("../calculator");
const calculatorPath = path.join(__dirname, "..", "calculator.js");

describe("calculate", () => {
  describe("basic operations from the example", () => {
    it("adds 2 and 3", () => {
      assert.equal(calculate("2", "+", "3"), 5);
    });

    it("subtracts 4 from 10", () => {
      assert.equal(calculate("10", "-", "4"), 6);
    });

    it("multiplies 45 by 2", () => {
      assert.equal(calculate("45", "*", "2"), 90);
    });

    it("divides 20 by 5", () => {
      assert.equal(calculate("20", "/", "5"), 4);
    });
  });

  describe("arithmetic edge cases", () => {
    it("adds decimal and negative operands", () => {
      assert.equal(calculate(-2.5, "+", 1), -1.5);
    });

    it("subtracts a negative operand", () => {
      assert.equal(calculate(3, "-", -4), 7);
    });

    it("multiplies by zero", () => {
      assert.equal(calculate(12, "*", 0), 0);
    });

    it("multiplies negative operands", () => {
      assert.equal(calculate(-3, "*", -4), 12);
    });

    it("returns a fractional result when dividing", () => {
      assert.equal(calculate(7, "/", 2), 3.5);
    });

    it("divides negative operands", () => {
      assert.equal(calculate(-12, "/", 3), -4);
    });

    it("rejects division by zero", () => {
      assert.throws(() => calculate(1, "/", 0), {
        name: "RangeError",
        message: "Cannot divide by zero.",
      });
    });

    it("rejects division by negative zero", () => {
      assert.throws(() => calculate(1, "/", -0), /Cannot divide by zero/);
    });
  });

  describe("invalid input", () => {
    it("rejects empty operands", () => {
      assert.throws(() => calculate("", "+", "2"), /Both operands must be numbers/);
      assert.throws(() => calculate("2", "+", " "), /Both operands must be numbers/);
    });

    it("rejects non-numeric and non-finite operands", () => {
      for (const value of ["abc", "Infinity", "1e309"]) {
        assert.throws(() => calculate(value, "+", "2"), /finite numbers/);
      }
    });

    it("rejects unsupported operations", () => {
      assert.throws(() => calculate(2, "%", 2), /Unsupported operation/);
    });

    it("rejects results outside the finite numeric range", () => {
      assert.throws(() => calculate("1e308", "*", "1e308"), /numeric range/);
    });
  });
});

describe("calculator CLI", () => {
  it("prints the result for each example operation", async (t) => {
    const examples = [
      ["2", "+", "3", "5"],
      ["10", "-", "4", "6"],
      ["45", "*", "2", "90"],
      ["20", "/", "5", "4"],
    ];

    for (const [left, operator, right, expected] of examples) {
      await t.test(`${left} ${operator} ${right}`, () => {
        const result = spawnSync(
          process.execPath,
          [calculatorPath, left, operator, right],
          { encoding: "utf8" },
        );

        assert.equal(result.status, 0, result.stderr);
        assert.equal(result.stdout.trim(), expected);
        assert.equal(result.stderr, "");
      });
    }
  });

  it("shows usage and exits unsuccessfully when arguments are missing", () => {
    const result = spawnSync(process.execPath, [calculatorPath], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Usage:/);
    assert.equal(result.stdout, "");
  });

  it("reports division by zero and exits unsuccessfully", () => {
    const result = spawnSync(
      process.execPath,
      [calculatorPath, "20", "/", "0"],
      { encoding: "utf8" },
    );

    assert.equal(result.status, 1);
    assert.match(result.stderr, /Cannot divide by zero/);
    assert.equal(result.stdout, "");
  });
});
