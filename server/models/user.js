const mongoose = require('mongoose');


const userSchema = new mongoose.Schema({
firebaseUid: { type: String, required: true, unique: true },
email: { type: String },
name: { type: String },
avatar: { type: String },
role: { type: String, enum: ['user', 'admin'], default: 'user' },
createdAt: { type: Date, default: Date.now }
});


module.exports = mongoose.model('user', userSchema);