const router = require("express").Router();
const validate = require("../middleware/validate");
const schemas = require("../validators/schemas");
const controller = require("../controllers/authController");

router.post("/register", validate(schemas.register), controller.register);
router.post("/login", validate(schemas.login), controller.login);

module.exports = router;

