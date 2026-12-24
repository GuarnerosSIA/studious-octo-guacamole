import { useApiData } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name?: string; mascot?: string; members?: unknown[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const { data, loading, error } = useApiData<TeamsResponse>('/api/teams');
  const teams = data?.teams ?? [];
  return (
    <CapabilityCard title="Teams" description="Manage teams and members." loading={loading} error={error} empty={teams.length === 0} emptyText="No teams available.">
      <ul>{teams.map((team, index) => (
        <li key={`${team.name ?? 'team'}-${index}`}>{team.name}{team.mascot ? ` — ${team.mascot}` : ''}{team.members?.length ? ` (${team.members.length} members)` : ''}</li>
      ))}</ul>
    </CapabilityCard>
  );
}
