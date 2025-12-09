const mongoose = require('mongoose');


const quizSchema = new mongoose.Schema({
title: { type: String, required: true },
description: String,
createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
createdAt: { type: Date, default: Date.now },
timeLimitSec: { type: Number, default: 0 },
public: { type: Boolean, default: true }
});


module.exports = mongoose.model('quiz', quizSchema);