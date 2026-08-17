import { RequestHandler } from "express";
import { getCurrentUser } from "../../lib/currentUser";
import * as eventsService from "./events.service";
import {
  createEventSchema,
  eventIdParamSchema,
  listEventsQuerySchema,
  updateEventSchema,
} from "./events.schemas";

export const listEvents: RequestHandler = async (req, res) => {
  const query = listEventsQuerySchema.parse(req.query);
  const result = await eventsService.listEvents(query);
  res.status(200).json(result);
};

export const getEvent: RequestHandler = async (req, res) => {
  const { id } = eventIdParamSchema.parse(req.params);
  const event = await eventsService.getEventById(id);
  res.status(200).json({ event });
};

export const createEvent: RequestHandler = async (req, res) => {
  const input = createEventSchema.parse(req.body);
  const requester = getCurrentUser(req);
  const event = await eventsService.createEvent(input, requester.id);
  res.status(201).json({ event });
};

export const updateEvent: RequestHandler = async (req, res) => {
  const { id } = eventIdParamSchema.parse(req.params);
  const input = updateEventSchema.parse(req.body);
  const requester = getCurrentUser(req);
  const event = await eventsService.updateEvent(id, requester, input);
  res.status(200).json({ event });
};

export const deleteEvent: RequestHandler = async (req, res) => {
  const { id } = eventIdParamSchema.parse(req.params);
  await eventsService.deleteEvent(id);
  res.status(204).send();
};
