import { Card } from 'react-bootstrap';
import Link from 'next/link';
import DynamicIcon from '@/components/DynamicIconDisplay';
import { Collection, WordCloud } from '@prisma/client';
import { truncateString } from '@/lib/WordCloudActions';

type Props = {
  id: number;
  title: string;
  description: string;
  owner: string;
  // views: number;
  // bookmarks: number;
  // language: string;
  // tags: string[];
  displayColorHue: number;
  displayColorSat: number;
  displayColorLit: number;
  displayIcon: string;
  // wordclouds: WordCloud[];
};

function stringToHslColor(
  seed: string,
  saturation: number = 70,
  lightness: number = 40
): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;

  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

const CollectionCard = ({coll}: {coll: Collection}) => {
  // const iconColor = `hsl(${displayColorHue}, ${displayColorSat}%, ${displayColorLit}%)`;

  return (
    <Card
      className="h-100 text-light"
      style={{
        maxWidth: '400px',
        background: `linear-gradient(210deg, hsl(${coll.displayColorHue}, ${coll.displayColorSat * 0.6}%, 10%), #00000067)`,
        border: '4px solid #919191',
        borderColor: `hsl(${coll.displayColorHue}, ${(coll.displayColorSat * 0.5)}%, ${(coll.displayColorLit *0.8)}%)`,
        borderRadius: '0.375rem',
        borderStyle: 'inset',
      }}
    >
      <Link
        href={`/analyze/${coll.id}`}
        className="text-decoration-none text-reset"
      >
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-1">
            <h5 className="card-title mb-0">
              {truncateString(coll.title, 32)}
            </h5>

            <span style={{ color: "white", flexShrink: 0, marginLeft: '8px' }}>
              <DynamicIcon name={coll.displayIcon} size={38} strokeWidth={1.6}/>
            </span>
          </div>

          <p className="card-text text-secondary">
            {truncateString(coll.description, 32)}
          </p>

          <p className="mb-2">
            <small>Owner: {coll.owner}</small>
          </p>
        </div>
      </Link>
    </Card>
  );
};

export default CollectionCard;
