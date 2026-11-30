const $ = (selector) => document.querySelector(selector);

const palette = ["#1f6f78", "#b5483a", "#6c5ba7", "#2f7d4f", "#b0791a", "#2b6cb0", "#a23d79"];

const state = {
  token: sessionStorage.getItem("murmur_token"),
  user: null,
  socket: null,
  room: null,
  rooms: [],
  lastUser: null,
  mode: "login",
  typingSent: false,
  typingTimer: null,
};

const colorFor = (name) => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
};

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const avatar = (name, small) => {
  const node = el("div", small ? "avatar sm" : "avatar", name.charAt(0).toUpperCase());
  node.style.setProperty("--c", colorFor(name));
  return node;
};

const clock = (time) => new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const setMode = (mode) => {
  state.mode = mode;
  const signup = mode === "signup";
  $("#tabLogin").setAttribute("aria-selected", String(!signup));
  $("#tabSignup").setAttribute("aria-selected", String(signup));
  $("#usernameField").classList.toggle("hidden", !signup);
  $("#password").autocomplete = signup ? "new-password" : "current-password";
  $("#authSubmit").textContent = signup ? "Create account" : "Sign in";
  $("#authError").textContent = "";
};

const showAuth = (message) => {
  $("#app").classList.add("hidden");
  $("#auth").classList.remove("hidden");
  $("#authError").textContent = message || "";
};

const closeSide = () => {
  $("#side").classList.remove("open");
  $("#scrim").classList.remove("show");
};

const renderRooms = () => {
  const list = $("#rooms");
  list.replaceChildren();
  state.rooms.forEach((name) => {
    const button = el("button", "room");
    button.type = "button";
    button.setAttribute("aria-current", String(name === state.room));
    button.append(el("span", "hash", "#"), el("span", null, name));
    button.addEventListener("click", () => {
      state.socket.emit("joinRoom", name);
      closeSide();
    });
    list.appendChild(button);
  });
};

const renderMembers = (users) => {
  const list = $("#members");
  list.replaceChildren();
  users.forEach((user) => {
    const row = el("div", "member");
    row.append(avatar(user.username, true), el("span", null, user.id === state.user.id ? `${user.username} (you)` : user.username), el("span", "dot"));
    list.appendChild(row);
  });
  $("#roomCount").textContent = `${users.length} online`;
};

const scrollFeed = () => {
  const feed = $("#feed");
  feed.scrollTop = feed.scrollHeight;
};

const clearEmpty = () => {
  const empty = $("#feed .empty");
  if (empty) empty.remove();
};

const addNotice = (text) => {
  clearEmpty();
  $("#feed").appendChild(el("div", "notice", text));
  state.lastUser = null;
  scrollFeed();
};

const addMessage = (message) => {
  clearEmpty();
  const own = message.userId === state.user.id;
  const first = state.lastUser !== message.userId;
  state.lastUser = message.userId;

  const row = el("div", `msg${own ? " own" : ""}${message.bot ? " bot" : ""}${first ? " first" : ""}`);
  row.appendChild(first ? avatar(message.user) : el("div", "spacer"));

  const body = el("div");
  if (first) {
    const meta = el("div", "meta");
    meta.append(el("b", null, message.user), el("span", null, clock(message.time)));
    body.appendChild(meta);
  }
  body.appendChild(el("div", "bubble", message.text));
  row.appendChild(body);

  $("#feed").appendChild(row);
  scrollFeed();
};

const connect = () => {
  const socket = io({ auth: { token: state.token } });
  state.socket = socket;

  socket.on("connect_error", (err) => signOut(err.message));

  socket.on("rooms", (list) => {
    state.rooms = list;
    renderRooms();
  });

  socket.on("joined", ({ room, history }) => {
    state.room = room;
    state.lastUser = null;
    $("#feed").replaceChildren();
    $("#roomTitle").textContent = `#${room}`;
    if (history.length === 0) {
      $("#feed").appendChild(el("div", "empty", "Nothing here yet. Say hello, or type /help to see what the bot can do."));
    } else {
      history.forEach(addMessage);
    }
    renderRooms();
    $("#message").focus();
  });

  socket.on("chatMessage", addMessage);
  socket.on("notice", addNotice);
  socket.on("presence", ({ room, users }) => {
    if (room === state.room) renderMembers(users);
  });

  socket.on("typing", (name) => {
    $("#typing").textContent = `${name} is typing…`;
    clearTimeout(state.typingTimer);
    state.typingTimer = setTimeout(() => ($("#typing").textContent = ""), 1500);
  });
};

const enter = () => {
  $("#auth").classList.add("hidden");
  $("#app").classList.remove("hidden");
  $("#meName").textContent = state.user.username;
  $("#meAvatar").replaceChildren(avatar(state.user.username));
  connect();
};

const signOut = (message) => {
  if (state.socket) state.socket.disconnect();
  state.socket = null;
  state.token = null;
  state.user = null;
  state.room = null;
  sessionStorage.removeItem("murmur_token");
  showAuth(message);
};

$("#tabLogin").addEventListener("click", () => setMode("login"));
$("#tabSignup").addEventListener("click", () => setMode("signup"));

$("#authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const submit = $("#authSubmit");
  submit.disabled = true;
  $("#authError").textContent = "";

  const payload = { email: $("#email").value, password: $("#password").value };
  if (state.mode === "signup") payload.username = $("#username").value;

  try {
    const res = await fetch(`/api/auth/${state.mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.errors ? data.errors.join(", ") : data.message);

    state.token = data.token;
    state.user = data.user;
    sessionStorage.setItem("murmur_token", data.token);
    $("#password").value = "";
    enter();
  } catch (err) {
    $("#authError").textContent = err.message;
  } finally {
    submit.disabled = false;
  }
});

$("#composer").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#message");
  const text = input.value.trim();
  if (!text) return;
  state.socket.emit("chatMessage", text);
  input.value = "";
});

$("#message").addEventListener("input", () => {
  if (state.typingSent || !state.socket) return;
  state.typingSent = true;
  state.socket.emit("typing");
  setTimeout(() => (state.typingSent = false), 1200);
});

$("#newRoom").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("#newRoomName");
  if (!input.value.trim()) return;
  state.socket.emit("joinRoom", input.value);
  input.value = "";
  closeSide();
});

$("#logout").addEventListener("click", () => signOut());

$("#menuBtn").addEventListener("click", () => {
  $("#side").classList.add("open");
  $("#scrim").classList.add("show");
});

$("#scrim").addEventListener("click", closeSide);

(async () => {
  setMode("login");
  if (!state.token) return;
  try {
    const res = await fetch("/api/auth/me", { headers: { Authorization: `Bearer ${state.token}` } });
    if (!res.ok) throw new Error();
    state.user = await res.json();
    enter();
  } catch (err) {
    signOut();
  }
})();
