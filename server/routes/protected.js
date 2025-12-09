const router = require("express").Router();
const auth = require("../middlewares/auth");

router.get("/profile", auth, (req, res) => {
    res.json({ message: "Protected Route", user: req.user });
});

module.exports = router;