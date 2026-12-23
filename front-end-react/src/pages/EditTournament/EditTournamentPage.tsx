import { useParams } from 'react-router';

// Placeholder: implemented in a later step.
export function EditTournamentPage() {
  // ActivatedRoute.snapshot.paramMap.get('id')
  const { id } = useParams();
  return <h2>EDIT_TOURNAMENT page (id={id})</h2>;
}
