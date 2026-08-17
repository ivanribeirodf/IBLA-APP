import { RequestHandler } from "express";
import * as announcementsService from "./announcements.service";
import { createAnnouncementSchema } from "./announcements.schemas";

export const createAnnouncement: RequestHandler = async (req, res) => {
  const input = createAnnouncementSchema.parse(req.body);
  const resultado = await announcementsService.createAnnouncement(input);
  res.status(200).json(resultado);
};
