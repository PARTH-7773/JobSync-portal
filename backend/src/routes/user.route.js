import { Router } from "express";
import userController from "../controllers/user.controller.js";
import { authMiddleware, seekerMiddleware } from "../middlewares/auth.middleware.js";
import { userLoginValidation, userRegisterValidation } from "../validations/UserInput.validation.js";

const router = Router()

router.get("/health", (req,res)=>{
     return res.json({ success: true, message: "All good.." });
})

/**
 * POST - POST/api/v1/user/register
 * @access - public
 * @description - user register OR create new user account
*/
router.post("/register", userRegisterValidation,
    userController.registerUser);

/**
 * POST - POST/api/v1/user/login
 * @access - public
 * @description - user login 
*/
router.post("/login", userLoginValidation, userController.loginUser)
router.post("/google-auth", userController.googleAuth)

router.get("/profile", authMiddleware, userController.getUserProfile);
router.patch("/account", authMiddleware, userController.updateUserAccount);
router.get("/logout", authMiddleware, userController.logoutUser)

router.patch("/update-profile", seekerMiddleware, userController.updateSeekerProfile);
router.get('/seeker-profile', seekerMiddleware , userController.getSeekerProfile)

export default router;