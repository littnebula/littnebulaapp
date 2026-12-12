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
      className="btn btn-gradient-grn px-4"
      style={{
        background: `linear-gradient(0deg, #ff0000, #4900479e)`,
        borderColor: 'rgb(255, 134, 134)',
        fontSize: '24px'
      }}
      onClick={handleDelete}
      disabled={isPending}
    >
      {isPending ? 'Deleting...' : 'Delete This Cluster'}
    </button>
  );
}