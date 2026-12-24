import { useApiData } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title?: string; reason?: string; focus?: string };
type WorkoutsResponse = { suggestions: Suggestion[] };

export default function Workouts() {
  const email = 'mona@example.com';
  const { data, loading, error } = useApiData<WorkoutsResponse>(`/api/workouts/suggestions/${encodeURIComponent(email)}`);
  const suggestions = data?.suggestions ?? [];
  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." loading={loading} error={error} empty={suggestions.length === 0} emptyText="No workout suggestions available.">
      <ul>{suggestions.map((suggestion, index) => (
        <li key={`${suggestion.title ?? 'workout'}-${index}`}>{suggestion.title}{suggestion.reason ? ` — ${suggestion.reason}` : ''}</li>
      ))}</ul>
    </CapabilityCard>
  );
}
