import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { registerPushToken } from "./pushTokens.controller";

export const pushTokensRouter = Router();

pushTokensRouter.use(authenticate);
pushTokensRouter.post("/", registerPushToken);
