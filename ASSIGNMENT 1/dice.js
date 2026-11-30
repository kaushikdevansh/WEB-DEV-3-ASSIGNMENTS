// dice.js
// Random Dice Generator using the crypto module
// Run: node dice.js [numberOfRolls]

const crypto = require("crypto");
const logger = require("./modules/logger");

// Generates a cryptographically secure random integer between 1 and 6
function rollDice() {
  // crypto.randomInt(min, max) -> min inclusive, max exclusive
  return crypto.randomInt(1, 7);
}

const rolls = parseInt(process.argv[2]) || 1;

logger.info(`Rolling the dice ${rolls} time(s)...`);

for (let i = 1; i <= rolls; i++) {
  const value = rollDice();
  console.log(`Roll ${i}: Dice Rolled: ${value}`);
}
