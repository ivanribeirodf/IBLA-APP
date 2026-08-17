import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { authorize } from "../../middleware/authorize";
import { createAnnouncement } from "./announcements.controller";

export const announcementsRouter = Router();

announcementsRouter.use(authenticate);
announcementsRouter.post("/", authorize("ADMIN"), createAnnouncement);
