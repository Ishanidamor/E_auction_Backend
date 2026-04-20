const router = require("express").Router();
const { submitContact } = require("../controllers/ContactController");

router.post("/contact", submitContact);

module.exports = router;