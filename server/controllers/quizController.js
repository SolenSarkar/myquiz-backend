const Quiz = require('../models/quiz');
const Question = require('../models/question');


exports.getQuizzes = async (req, res) => {
const page = parseInt(req.query.page || '1', 10);
const limit = parseInt(req.query.limit || '10', 10);
const skip = (page - 1) * limit;


try {
const total = await Quiz.countDocuments({});
const quizzes = await Quiz.find({})
.sort({ createdAt: -1 })
.skip(skip)
.limit(limit)
.populate('createdBy', 'name email');


res.json({
page,
limit,
total,
totalPages: Math.ceil(total / limit),
quizzes
});
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
};
exports.getQuiz = async (req, res) => {
const { id } = req.params;
try {
const quiz = await Quiz.findById(id).populate('createdBy', 'name email');
if (!quiz) return res.status(404).json({ error: 'Quiz not found' });


const questions = await Question.find({ quiz: id }).select('-correctIndex');
res.json({ quiz, questions });
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
};
exports.createQuiz = async (req, res) => {
const { title, description, timeLimitSec, public: isPublic } = req.body;
if (!title) return res.status(400).json({ error: 'Title required' });


try {
const quiz = await Quiz.create({
title,
description,
timeLimitSec: timeLimitSec || 0,
createdBy: req.user._id,
public: typeof isPublic === 'boolean' ? isPublic : true
});
res.status(201).json(quiz);
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
};
exports.updateQuiz = async (req, res) => {
const { id } = req.params;
const updates = (({ title, description, timeLimitSec, public: isPublic }) => ({ title, description, timeLimitSec, public: isPublic }))(req.body);


try {
const quiz = await Quiz.findById(id);
if (!quiz) return res.status(404).json({ error: 'Quiz not found' });


const isCreator = quiz.createdBy.equals(req.user._id);
const isAdmin = req.user.role === 'admin' || false;


if (!isCreator && !isAdmin) {
return res.status(403).json({ error: 'Only creator or admin can edit' });
}


Object.keys(updates).forEach(k => {
if (typeof updates[k] !== 'undefined') quiz[k] = updates[k];
});


await quiz.save();
res.json(quiz);
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
};
exports.deleteQuiz = async (req, res) => {
const { id } = req.params;
try {
const quiz = await Quiz.findById(id);
if (!quiz) return res.status(404).json({ error: 'Quiz not found' });


const isCreator = quiz.createdBy.equals(req.user._id);
const isAdmin = req.user.role === 'admin' || false;


if (!isCreator && !isAdmin) {
return res.status(403).json({ error: 'Only creator or admin can delete' });
}


await Question.deleteMany({ quiz: id });
const Score = require('../models/score');
await Score.deleteMany({ quiz: id });
await quiz.deleteOne();


res.json({ ok: true });
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
};
exports.addQuestion = async (req, res) => {
const { id } = req.params;
const { text, options, correctIndex, points } = req.body;
if (!text || !Array.isArray(options) || typeof correctIndex !== 'number') {
return res.status(400).json({ error: 'Invalid payload' });
}


try {
const quiz = await Quiz.findById(id);
if (!quiz) return res.status(404).json({ error: 'Quiz not found' });


const isCreator = quiz.createdBy.equals(req.user._id);
const isAdmin = req.user.role === 'admin' || false;


if (!isCreator && !isAdmin) {
return res.status(403).json({ error: 'Only creator or admin can add questions' });
}


const question = await Question.create({ quiz: id, text, options, correctIndex, points });
res.status(201).json(question);
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
};