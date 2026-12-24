import { useApiData } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type?: string; minutes?: number; points?: number };
type ActivitiesResponse = { activities: Activity[] };

export default function Activities() {
  const { data, loading, error } = useApiData<ActivitiesResponse>('/api/activities');
  const activities = data?.activities ?? [];
  return (
    <CapabilityCard title="Activities" description="Track student activity minutes and points." loading={loading} error={error} empty={activities.length === 0} emptyText="No activities available.">
      <ul>{activities.map((activity, index) => (
        <li key={`${activity.type ?? 'activity'}-${index}`}>{activity.type}{activity.minutes !== undefined ? ` - ${activity.minutes} minutes` : ''}{activity.points !== undefined ? ` (${activity.points} points)` : ''}</li>
      ))}</ul>
    </CapabilityCard>
  );
}
