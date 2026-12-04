function toFiniteNumber(input, name) {
  if (String(input).trim() === "") {
    throw new TypeError(`${name} must be a number.`);
  }

  const value = Number(input);
  if (!Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }

  return value;
}

function assertFiniteResult(result) {
  if (!Number.isFinite(result)) {
    throw new RangeError("The result is outside the supported numeric range.");
  }

  return result;
}

function modulo(a, b) {
  const dividend = toFiniteNumber(a, "Dividend");
  const divisor = toFiniteNumber(b, "Divisor");

  if (divisor === 0) {
    throw new RangeError("Cannot calculate modulo by zero.");
  }

  return assertFiniteResult(dividend % divisor);
}

function power(base, exponent) {
  const finiteBase = toFiniteNumber(base, "Base");
  const finiteExponent = toFiniteNumber(exponent, "Exponent");

  return assertFiniteResult(finiteBase ** finiteExponent);
}

function squareRoot(n) {
  const value = toFiniteNumber(n, "Value");

  if (value < 0) {
    throw new RangeError("Cannot calculate the square root of a negative number.");
  }

  return assertFiniteResult(Math.sqrt(value));
}

function calculate(leftInput, operator, rightInput) {
  if (
    String(leftInput).trim() === "" ||
    String(rightInput).trim() === ""
  ) {
    throw new TypeError("Both operands must be numbers.");
  }

  const left = Number(leftInput);
  const right = Number(rightInput);

  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError("Both operands must be finite numbers.");
  }

  // Supported operations: addition (+), subtraction (-), multiplication (*), and division (/).
  // Extended operations: modulo (%) and exponentiation (**); square root is available as sqrt <number>.
  let result;
  switch (operator) {
    case "+":
      result = left + right;
      break;
    case "-":
      result = left - right;
      break;
    case "*":
      result = left * right;
      break;
    case "/":
      if (right === 0) {
        throw new RangeError("Cannot divide by zero.");
      }
      result = left / right;
      break;
    case "%":
      result = modulo(left, right);
      break;
    case "**":
      result = power(left, right);
      break;
    default:
      throw new TypeError(`Unsupported operation "${operator}". Use +, -, *, /, %, or **.`);
  }

  return assertFiniteResult(result);
}

function main(args) {
  if (args.length === 2 && args[0] === "sqrt") {
    try {
      console.log(squareRoot(args[1]));
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
    return;
  }

  if (args.length !== 3) {
    console.error(
      "Usage: node src/calculator.js <number> <+|-|*|/|%|**> <number>\n" +
        "   or: node src/calculator.js sqrt <number>",
    );
    process.exitCode = 1;
    return;
  }

  try {
    console.log(calculate(args[0], args[1], args[2]));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

Object.assign(calculate, { calculate, modulo, power, squareRoot });

module.exports = calculate;

if (require.main === module) {
  main(process.argv.slice(2));
}
