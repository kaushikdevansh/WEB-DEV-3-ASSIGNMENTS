// app.js
// Demonstrates reusing custom modules: isEven and logger
// Usage: node app.js

const isEven = require("./modules/isEven");
const logger = require("./modules/logger");

logger.info("Starting module reusability demo...");

const numbers = [2, 7, 10, 15, 42, 101];

numbers.forEach((num) => {
  if (isEven(num)) {
    logger.success(`${num} is EVEN`);
  } else {
    logger.info(`${num} is ODD`);
  }
});

logger.info("Demo finished.");
