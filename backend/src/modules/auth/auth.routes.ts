import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authLimiter } from "../../middleware/rate-limit";
import {
  changePasswordHandler,
  loginHandler,
  logoutAllHandler,
  logoutHandler,
  meHandler,
  refreshHandler,
} from "./auth.controller";

export const authRouter = Router();

authRouter.post("/login", authLimiter, loginHandler);
authRouter.post("/refresh", authLimiter, refreshHandler);
authRouter.post("/logout", logoutHandler);
authRouter.post("/logout-all", authenticate, logoutAllHandler);
authRouter.get("/me", authenticate, meHandler);
authRouter.post("/change-password", authenticate, changePasswordHandler);
