import { RequestHandler } from "express";
import { getCurrentUser } from "../../lib/currentUser";
import * as prayerRequestsService from "./prayerRequests.service";
import {
  createPrayerRequestSchema,
  listPrayerRequestsQuerySchema,
  prayerRequestIdParamSchema,
  updatePrayerRequestStatusSchema,
} from "./prayerRequests.schemas";

export const listPrayerRequests: RequestHandler = async (req, res) => {
  const query = listPrayerRequestsQuerySchema.parse(req.query);
  const requester = getCurrentUser(req);
  const result = await prayerRequestsService.listPrayerRequests(
    query,
    requester.id,
  );
  res.status(200).json(result);
};

export const createPrayerRequest: RequestHandler = async (req, res) => {
  const input = createPrayerRequestSchema.parse(req.body);
  const requester = getCurrentUser(req);
  const prayerRequest = await prayerRequestsService.createPrayerRequest(
    input,
    requester.id,
  );
  res.status(201).json({ prayerRequest });
};

export const updatePrayerRequestStatus: RequestHandler = async (req, res) => {
  const { id } = prayerRequestIdParamSchema.parse(req.params);
  const { status } = updatePrayerRequestStatusSchema.parse(req.body);
  const requester = getCurrentUser(req);
  const prayerRequest = await prayerRequestsService.updatePrayerRequestStatus(
    id,
    status,
    requester.id,
  );
  res.status(200).json({ prayerRequest });
};

export const deletePrayerRequest: RequestHandler = async (req, res) => {
  const { id } = prayerRequestIdParamSchema.parse(req.params);
  const requester = getCurrentUser(req);
  await prayerRequestsService.deletePrayerRequest(id, requester);
  res.status(204).send();
};

export const prayForRequest: RequestHandler = async (req, res) => {
  const { id } = prayerRequestIdParamSchema.parse(req.params);
  const requester = getCurrentUser(req);
  const prayerRequest = await prayerRequestsService.prayForRequest(
    id,
    requester.id,
  );
  res.status(200).json({ prayerRequest });
};
