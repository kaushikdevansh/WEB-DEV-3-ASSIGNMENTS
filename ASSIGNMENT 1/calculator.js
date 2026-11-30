// calculator.js
// CLI-based calculator using process.argv
// Usage: node calculator.js <operation> <num1> <num2>
// Example: node calculator.js add 10 5

const logger = require("./modules/logger");

// process.argv[0] = node path, [1] = script path, [2..] = actual arguments
const args = process.argv.slice(2);
const [operation, a, b] = args;

const num1 = parseFloat(a);
const num2 = parseFloat(b);

function calculate(op, x, y) {
  switch (op) {
    case "add":
      return x + y;
    case "sub":
    case "subtract":
      return x - y;
    case "mul":
    case "multiply":
      return x * y;
    case "div":
    case "divide":
      if (y === 0) {
        throw new Error("Division by zero is not allowed");
      }
      return x / y;
    default:
      throw new Error(`Unknown operation: "${op}"`);
  }
}

// Validate inputs
if (!operation || isNaN(num1) || isNaN(num2)) {
  logger.error("Invalid input. Usage: node calculator.js <add|sub|mul|div> <num1> <num2>");
  process.exit(1);
}

try {
  const result = calculate(operation, num1, num2);
  logger.info(`Operation: ${operation} (${num1}, ${num2})`);
  console.log(`Result: ${result}`);
} catch (err) {
  logger.error(err.message);
  process.exit(1);
}
