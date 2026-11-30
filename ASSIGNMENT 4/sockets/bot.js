module.exports = (input, ctx) => {
  const [command, ...args] = input.slice(1).trim().split(/\s+/);
  const name = (command || "").toLowerCase();

  if (name === "help") return "Try /time, /users, /rooms, /roll [sides] or /flip.";
  if (name === "time") return `Server time is ${new Date().toUTCString()}.`;
  if (name === "users") {
    const names = ctx.users.map((u) => u.username).join(", ");
    return `${ctx.users.length} online in #${ctx.room}: ${names}.`;
  }
  if (name === "rooms") return `Rooms: ${ctx.rooms.map((r) => "#" + r).join(", ")}.`;
  if (name === "roll") {
    const sides = Math.min(Math.max(parseInt(args[0], 10) || 6, 2), 1000);
    return `Rolled a d${sides} and got ${1 + Math.floor(Math.random() * sides)}.`;
  }
  if (name === "flip") return Math.random() < 0.5 ? "Heads." : "Tails.";
  return `I don't know /${name}. Try /help.`;
};
