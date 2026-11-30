// modules/logger.js
// Custom logger module that prints timestamped log messages

function log(message, type = "INFO") {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${type}] ${message}`);
}

// Export multiple helper functions using an object
module.exports = {
  log,
  info: (msg) => log(msg, "INFO"),
  success: (msg) => log(msg, "SUCCESS"),
  error: (msg) => log(msg, "ERROR"),
};
