const mongoose = require('mongoose');


const questionSchema = new mongoose.Schema({
quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
text: { type: String, required: true },
options: [{ type: String, required: true }],
correctIndex: { type: Number, required: true },
points: { type: Number, default: 1 }
});


module.exports = mongoose.model('question', questionSchema);