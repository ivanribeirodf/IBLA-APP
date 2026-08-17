import { RequestHandler } from "express";
import { getCurrentUser } from "../../lib/currentUser";
import * as pushTokensService from "./pushTokens.service";
import { registerPushTokenSchema } from "./pushTokens.schemas";

export const registerPushToken: RequestHandler = async (req, res) => {
  const { expoPushToken } = registerPushTokenSchema.parse(req.body);
  const requester = getCurrentUser(req);
  const pushToken = await pushTokensService.registerPushToken(
    requester.id,
    expoPushToken,
  );
  res.status(201).json({ pushToken });
};
