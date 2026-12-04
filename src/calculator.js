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
    default:
      throw new TypeError(`Unsupported operation "${operator}". Use +, -, *, or /.`);
  }

  if (!Number.isFinite(result)) {
    throw new RangeError("The result is outside the supported numeric range.");
  }

  return result;
}

function main(args) {
  if (args.length !== 3) {
    console.error("Usage: node src/calculator.js <number> <+|-|*|/> <number>");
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

module.exports = calculate;

if (require.main === module) {
  main(process.argv.slice(2));
}
