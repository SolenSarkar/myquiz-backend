const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "verysecretkey";
const JWT_EXPIRE = "7d";

exports.generateToken = (user) => {
    const payload = {
        id: user._id || user.id,
        email: user.email || user.email,
    };
    if (user.role) payload.role = user.role;

    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRE });
};

exports.verifyToken = (token) => {
    return jwt.verify(token, JWT_SECRET);
};