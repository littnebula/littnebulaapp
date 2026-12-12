'use client';

import { useTransition } from 'react';
import { deleteWordCloud } from '@/lib/dbActions';

export default function DeleteWordCloudButton({ wordcloudId }: { wordcloudId: number }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    const confirmed = window.confirm('Abandon This Territory?');
    if (!confirmed) return;

    startTransition(async () => {
      await deleteWordCloud(wordcloudId);
    });
  };

  return (
    <button
      type="button"
      className="btn btn-gradient-grn px-4"
      style={{
        background: `linear-gradient(180deg, #ff0000, #4900479e)`,
        borderColor: 'rgb(255, 134, 134)',
        fontSize: '24px'
      }}
      onClick={handleDelete}
      disabled={isPending}
    >
      {isPending ? 'Deleting...' : 'Delete This Territory'}
    </button>
  );
}