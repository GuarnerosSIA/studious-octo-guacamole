import { Activity, Team, User, Workout } from '../models/index.js';
import { HttpError, isRecord, requireObjectIdArray, requiredObjectId, requiredString } from '../utils/validation.js';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw new HttpError('Request body must be an object', 400);

  const userId = requiredObjectId(input, 'userId');
  const teamId = requiredObjectId(input, 'teamId');
  const type = requiredString(input, 'type');
  const minutes = input.minutes;
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw new HttpError('minutes must be a positive number', 400);
  }

  const [user, team] = await Promise.all([User.findById(userId).lean(), Team.findById(teamId).lean()]);
  if (!user) throw new HttpError('userId references no existing user', 404);
  if (!team) throw new HttpError('teamId references no existing team', 404);

  return Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) throw new HttpError('Request body must be an object', 400);

  const name = requiredString(input, 'name');
  const mascot = requiredString(input, 'mascot');
  const members = requireObjectIdArray(input, 'members');
  const uniqueMembers = [...new Map(members.map((id) => [id.toString(), id])).values()];

  if (uniqueMembers.length > 0) {
    const existingCount = await User.countDocuments({ _id: { $in: uniqueMembers } });
    if (existingCount !== uniqueMembers.length) {
      throw new HttpError('members contains a userId that references no existing user', 404);
    }
  }

  const team = await Team.create({ name, mascot, members: uniqueMembers });
  if (uniqueMembers.length > 0) {
    await User.updateMany({ _id: { $in: uniqueMembers } }, { $set: { team: team._id } });
  }
  return team;
}

export async function getLeaderboard() {
  return [];
}

export async function suggestWorkouts(_userEmail: string) {
  return Workout.find().limit(1).lean();
}

export { User };
