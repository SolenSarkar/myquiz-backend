const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const scoreCtrl = require('../controllers/scoreController');


router.post('/:id/submit', auth, scoreCtrl.submitAnswers);
router.get('/:id/leaderboard', scoreCtrl.leaderboard);


module.exports = router;