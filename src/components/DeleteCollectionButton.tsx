'use client';

import { useTransition } from 'react';
import { deleteCollection } from '@/lib/dbActions';

export default function DeleteCollectionButton({ collectionId }: { collectionId: number }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    const confirmed = window.confirm('Dissolve This Cluster?');
    if (!confirmed) return;

    startTransition(async () => {
      await deleteCollection(collectionId);
    });
  };

  return (
    <button
      type="button"
      className="btn btn-danger btn-lg float-right" 
      onClick={handleDelete}
      disabled={isPending}
    >
      {isPending ? 'Deleting...' : 'Delete This Cluster'}
    </button>
  );
}