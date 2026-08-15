const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

console.log("Auth Controller:", authController);

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/register-doctor", authController.registerDoctor);

module.exports = router;
