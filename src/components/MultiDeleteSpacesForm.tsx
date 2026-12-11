'use client';

import { DeletionMultipleSpaces } from "@/lib/dbActions";
import { redirect } from "next/navigation";
import { useState } from "react";
import swal from 'sweetalert';

export interface Space {idx: number, id: number, title: string, type: string }

const MultiDeleteSpaces = ({ spaceset }: { spaceset: Space[] }) => {
    // 1. Track checked items by storing their IDs in an array
  const [selectedIds, setSelectedIds] = useState<Space[]>([]); // 'email' checked by default

  // 2. Toggle an option on or off
  const handleToggle = (spc: Space) => {
    setSelectedIds((prev) =>
      prev.includes(spc)
        ? prev.filter((item) => item.idx !== spc.idx) // Remove if already checked
        : [...prev, spc] // Add if unchecked
    );
  };

  // 3. Handle form submission
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    // console.log('Submitted options:', selectedIds);
    const wcIds = selectedIds.filter((space) => space.type === 'wordcloud').map((space) => space.id)
    const collIds = selectedIds.filter((space) => space.type === 'collection').map((space) => space.id)
    await DeletionMultipleSpaces(wcIds, collIds)
    await swal('Results', "Spaces have Been Culled from Nebula", 'success', {
      timer: 2000,
    });
    redirect('/addByFiles')
  };

  console.log(spaceset)
  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md p-4 border rounded">
      <h2 className="text-lg font-semibold">Mark Territories and Clusters to be Culled:</h2>

      <div className="space-y-2">
        {spaceset.map((space) => (
          <label key={space.idx} className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selectedIds.includes(space)}
              onChange={() => handleToggle(space)}
              className="w-4 h-4"
            />
            <span className="m-2">{space.title}</span>
          </label>
        ))}
      </div>

      {/* Live preview of tracked state */}
      <div className="text-sm text-gray-600 bg-gray-100 p-2 rounded">
        Currently checked: {selectedIds.length > 0 ? selectedIds.map((item) => item.title).join(', ') : 'None'}
      </div>

      <button
        type="submit"
        className="px-4 py-2 bg-dark text-white rounded"
      >
        Exterminate
      </button>
    </form>
  );

}

export default MultiDeleteSpaces;
