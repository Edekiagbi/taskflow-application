const router = require("express").Router();
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const schemas = require("../validators/schemas");
const controller = require("../controllers/projectController");

router.use(auth);
router.get("/", controller.list);
router.post("/", validate(schemas.project), controller.create);
router.put("/:id", validate(schemas.project), controller.update);
router.delete("/:id", controller.remove);

module.exports = router;

