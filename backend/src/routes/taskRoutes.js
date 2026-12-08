const router = require("express").Router();
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const schemas = require("../validators/schemas");
const controller = require("../controllers/taskController");

router.use(auth);
router.get("/", controller.list);
router.get("/stats", controller.stats);
router.post("/", validate(schemas.task), controller.create);
router.put("/:id", validate(schemas.task), controller.update);
router.delete("/:id", controller.remove);

module.exports = router;

