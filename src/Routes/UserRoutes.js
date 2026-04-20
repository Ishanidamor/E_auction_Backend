const router = require("express").Router()
const userController = require("../controllers/UserController")
const validateToken = require("../middleware/AuthMiddleware")
const adminMiddleware = require("../middleware/AdminMiddleware");

router.post("/register",userController.registerUser)
router.post("/login",userController.loginUser)
router.get("/profile", validateToken, userController.getUserProfile)
router.put("/update", validateToken, userController.updateUserProfile);
router.post("/forgotpassword",userController.forgotPassword)
router.put("/resetpassword/:token", userController.resetPassword);
router.post("/logout", validateToken, userController.logoutUser);
// 🔐 ADMIN ROUTES
router.get(  "/admin/users", validateToken, adminMiddleware,  userController.getAllUsers);

router.delete(  "/admin/users/:id",  validateToken,  adminMiddleware,  userController.deleteUser);

router.put(  "/admin/users/toggle-status/:id", validateToken,adminMiddleware,userController.toggleUserStatus);

router.put("/admin/users/approve-seller/:id",validateToken,adminMiddleware,userController.approveSeller);


module.exports = router