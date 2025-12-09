const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const requireAdmin = require('../middlewares/admin');
const quizCtrl = require('../controllers/quizController');


// Public: list quizzes (paginated)
router.get('/', quizCtrl.getQuizzes);


// Public: view single quiz (no correct answers)
router.get('/:id', quizCtrl.getQuiz);


// Protected: create quiz (any authenticated user)
router.post('/', auth, quizCtrl.createQuiz);


// Protected: update quiz (creator or admin)
router.put('/:id', auth, quizCtrl.updateQuiz);


// Protected: delete quiz (creator or admin)
router.delete('/:id', auth, quizCtrl.deleteQuiz);


// Protected: add question (creator or admin)
router.post('/:id/questions', auth, quizCtrl.addQuestion);


// Admin-only example route: get all quizzes (requires admin header)
router.get('/admin/all', auth, requireAdmin, async (req, res) => {
const Quiz = require('../models/quiz');
const all = await Quiz.find({}).populate('createdBy', 'name email');
res.json(all);
});


module.exports = router;