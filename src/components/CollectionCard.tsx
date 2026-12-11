import { Card } from 'react-bootstrap';
import Link from 'next/link';
import DynamicIcon from '@/components/DynamicIconDisplay';
import { Collection } from '@prisma/client';
import { truncateString } from '@/lib/WordCloudActions';
import ReportButton from '@/components/ReportButton';

const CollectionCard = ({
  coll,
  truncLimit = 32,
  currentUserId,
}: {
  coll: Collection;
  truncLimit?: number;
  currentUserId: number | null;
}) => {
  return (
    <Card
      className="w-100 h-100 text-light"
      style={{
        background: `linear-gradient(210deg, hsl(${coll.displayColorHue}, ${coll.displayColorSat * 0.6}%, 10%), #00000067)`,
        border: '4px solid #919191',
        borderColor: `hsl(${coll.displayColorHue}, ${(coll.displayColorSat * 0.5)}%, ${(coll.displayColorLit * 0.8)}%)`,
        borderRadius: '0.375rem',
        borderStyle: 'inset',
      }}
    >
      <Link
        href={`/analyze/${coll.id}`}
        className="text-decoration-none text-reset stretched-link"
      >
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-1">
            <h5 className="card-title mb-0">
              {truncateString(coll.title, truncLimit)}
            </h5>

            <span style={{ color: 'white', flexShrink: 0, marginLeft: '8px' }}>
              <DynamicIcon name={coll.displayIcon} size={38} strokeWidth={1.6} />
            </span>
          </div>

          <p className="card-text text-secondary">
            {truncateString(coll.description, truncLimit)}
          </p>

          <p className="mb-2">
            <small>Owner: {truncateString(coll.owner, truncLimit)}</small>
          </p>
        </div>
      </Link>

      <div className="position-relative text-center px-3 pb-2 mt-auto">
        <div
          className="position-absolute end-0 me-3"
          style={{ zIndex: 5, top: '-30px' }}
        >
          <ReportButton
            collectionId={coll.id}
            ownerId={coll.userId}
            currentUserId={currentUserId}
          />
        </div>
      </div>
    </Card>
  );
};

export default CollectionCard;
