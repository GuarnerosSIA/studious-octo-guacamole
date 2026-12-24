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
  const totals = await Activity.aggregate<{ _id: unknown; totalPoints: number }>([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);

  const teams = await Team.find({ _id: { $in: totals.map((entry) => entry._id) } }).lean();
  const teamsById = new Map(teams.map((team) => [team._id.toString(), team.name]));
  const ranked = totals
    .map((entry) => ({
      teamName: teamsById.get(String(entry._id)) ?? 'Unknown team',
      totalPoints: entry.totalPoints,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));

  return ranked;
}

export async function suggestWorkouts(userEmail: string) {
  const email = decodeURIComponent(userEmail).trim();
  const user = await User.findOne({ email }).lean();
  if (!user) throw new HttpError('User not found', 404);

  const recentActivities = await Activity.find({ user: user._id })
    .sort({ occurredAt: -1 })
    .limit(10)
    .lean();
  const recentFocus = recentActivities[0]?.type?.trim().toLowerCase();
  const goal = typeof user.fitnessGoal === 'string' ? user.fitnessGoal.trim().toLowerCase() : '';
  const desiredFocus = goal || recentFocus || '';

  const workouts = await Workout.find().lean();
  const focused = desiredFocus
    ? workouts.find((workout) => workout.focus?.toLowerCase() === desiredFocus ||
      (recentFocus && workout.focus?.toLowerCase() === recentFocus))
    : undefined;
  const suggestion = focused ?? workouts[0];
  if (!suggestion) return [];

  const reasonActivity = recentFocus ? `Based on your recent ${recentFocus} activity` : 'Based on your activity profile';
  const reasonGoal = goal ? ` and ${goal} fitness goal` : '';
  return [{
    ...suggestion,
    reason: `${reasonActivity}${reasonGoal}.`,
  }];
}

export { User };
