const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const sign = (user) =>
  jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

const publicUser = (user) => ({ id: user.id, username: user.username, email: user.email });

exports.signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body || {};
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email and password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const cleanUsername = String(username).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const taken = await User.findOne({ $or: [{ email: cleanEmail }, { username: cleanUsername }] });
    if (taken) return res.status(409).json({ message: "That username or email is already taken" });

    const hashed = await bcrypt.hash(String(password), 10);
    const user = await User.create({ username: cleanUsername, email: cleanEmail, password: hashed });

    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select("+password");
    const match = user && (await bcrypt.compare(String(password), user.password));
    if (!match) return res.status(401).json({ message: "Wrong email or password" });

    res.json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Account not found" });
    res.json(publicUser(user));
  } catch (err) {
    next(err);
  }
};
