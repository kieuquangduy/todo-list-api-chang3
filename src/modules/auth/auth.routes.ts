import { Router } from "express";
import { authenticate } from "../../middlewares/authenticate.js";
import { validate } from "../../middlewares/validate.js";
import { login, me, register } from "./auth.controller.js";
import { loginSchema, registerSchema } from "./auth.validation.js";

const router = Router();

router.get("/me", authenticate, me);

router.post("/register", validate(registerSchema), register);

router.post("/login", validate(loginSchema), login);

export default router;
