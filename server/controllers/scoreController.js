const Question = require('../models/question');
const Score = require('../models/score');


exports.submitAnswers = async (req, res) => {
const { id } = req.params;
const { answers } = req.body;
if (!Array.isArray(answers)) return res.status(400).json({ error: 'Answers array required' });


try {
const questionIds = answers.map(a => a.questionId);
const questions = await Question.find({ _id: { $in: questionIds }, quiz: id });


let total = 0;
let obtained = 0;


const questionMap = {};
questions.forEach(q => {
questionMap[q._id.toString()] = q;
total += q.points || 1;
});


for (const a of answers) {
const q = questionMap[a.questionId];
if (!q) continue;
if (q.correctIndex === a.selectedIndex) {
obtained += (q.points || 1);
}
}


const scoreDoc = await Score.create({
user: req.user._id,
quiz: id,
score: obtained,
maxScore: total
});


res.json({ score: obtained, maxScore: total, scoreId: scoreDoc._id });
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
};
exports.leaderboard = async (req, res) => {
const { id } = req.params;
const limit = parseInt(req.query.limit || process.env.LEADERBOARD_LIMIT || '10', 10);


try {
const pipeline = [
{ $match: { quiz: require('mongoose').Types.ObjectId(id) } },
{ $sort: { score: -1, createdAt: 1 } },
{
$group: {
_id: "$user",
topScore: { $first: "$score" },
maxScore: { $first: "$maxScore" },
lastPlayed: { $first: "$createdAt" }
}
},
{ $sort: { topScore: -1, lastPlayed: 1 } },
{ $limit: limit },
{
$lookup: {
from: "users",
localField: "_id",
foreignField: "_id",
as: "user"
}
},
{ $unwind: "$user" },
{
$project: {
_id: 0,
userId: "$user._id",
name: "$user.name",
email: "$user.email",
avatar: "$user.avatar",
topScore: 1,
maxScore: 1,
lastPlayed: 1
}
}
];


const Score = require('../models/score');
const results = await Score.aggregate(pipeline);
res.json({ leaderboard: results });
} catch (err) {
console.error(err);
res.status(500).json({ error: 'Server error' });
}
};
