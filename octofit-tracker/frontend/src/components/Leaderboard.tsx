import { useApiData } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName?: string; totalPoints?: number; rank?: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

export default function Leaderboard() {
  const { data, loading, error } = useApiData<LeaderboardResponse>('/api/leaderboard');
  const entries = data?.leaderboard ?? [];
  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals." loading={loading} error={error} empty={entries.length === 0} emptyText="No leaderboard rankings or scores available.">
      <ol>{entries.map((entry, index) => (
        <li key={`${entry.teamName ?? 'team'}-${index}`}>{entry.teamName} - {entry.totalPoints} points</li>
      ))}</ol>
    </CapabilityCard>
  );
}
