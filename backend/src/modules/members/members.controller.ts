import { RequestHandler } from "express";
import { getCurrentUser } from "../../lib/currentUser";
import * as membersService from "./members.service";
import {
  listMembersQuerySchema,
  memberIdParamSchema,
  updateMemberAdminSchema,
  updateMemberSelfSchema,
} from "./members.schemas";

export const listMembers: RequestHandler = async (req, res) => {
  const query = listMembersQuerySchema.parse(req.query);
  const result = await membersService.listMembers(query);
  res.status(200).json(result);
};

export const getMember: RequestHandler = async (req, res) => {
  const { id } = memberIdParamSchema.parse(req.params);
  const requester = getCurrentUser(req);
  const member = await membersService.getMemberById(id, requester);
  res.status(200).json({ member });
};

export const updateMember: RequestHandler = async (req, res) => {
  const { id } = memberIdParamSchema.parse(req.params);
  const requester = getCurrentUser(req);

  // Admin pode alterar papel/ativo além do próprio perfil; membro comum, não.
  const input =
    requester.papel === "ADMIN"
      ? updateMemberAdminSchema.parse(req.body)
      : updateMemberSelfSchema.parse(req.body);

  const member = await membersService.updateMember(id, requester, input);
  res.status(200).json({ member });
};

export const deleteMember: RequestHandler = async (req, res) => {
  const { id } = memberIdParamSchema.parse(req.params);
  const member = await membersService.deactivateMember(id);
  res.status(200).json({ member });
};
