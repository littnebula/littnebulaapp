import { Card } from 'react-bootstrap';
import Link from 'next/link';
import DynamicIcon from '@/components/DynamicIconDisplay';
import { truncateString } from '@/lib/WordCloudActions';

type Props = {
  id: number;
  title: string;
  description: string;
  owner: string;
  views: number;
  bookmarks: number;
  language: string;
  tags: string[];
  displayColorHue: number;
  displayColorSat: number;
  displayColorLit: number;
  displayIcon: string;
};

function stringToHslColor(
  seed: string,
  saturation: number = 70,
  lightness: number = 50
): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}

const WordCloudCard = ({
  id,
  title,
  description,
  owner,
  views,
  bookmarks,
  language,
  tags,
  displayColorHue,
  displayColorSat,
  displayColorLit,
  displayIcon,
}: Props) => {
  // const iconColor = `hsl(${displayColorHue}, ${displayColorSat}%, ${displayColorLit}%)`;
  return (
    <Card
      className="h-100 text-light"
      style={{
        maxWidth: '400px',
        background: `linear-gradient(210deg, hsl(${displayColorHue}, ${displayColorSat * 0.6}%, 10%), #00000067)`,
        border: '2px solid #b9b9b9',
        borderColor: `hsl(${displayColorHue}, ${(displayColorSat * 0.5)}%, ${(displayColorLit *0.8)}%)`,
        borderRadius: '0.375rem',
        borderStyle: 'outset',

      }}
    >
      <Link
        href={`/examine/${id}`}
        className="text-decoration-none text-reset"
      >
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-1">
            <h5 className="card-title mb-0">
              {title}
            </h5>

            <span style={{ color: "white", flexShrink: 0, marginLeft: '8px' }}>
              <DynamicIcon name={displayIcon} size={44} strokeWidth={1.6}/>
            </span>
          </div>

          <p className="mb-2" style={{color: '#b4b4b4'}}>
            <small>
              {new Intl.DisplayNames(['en'], { type: 'language' }).of(language) ?? language}
            </small>
          </p>

          <p className="card-text" style={{color: '#b4b4b4'}}>
            {description}
          </p>

          <p className="mb-2">
            <small>Owner: {owner}</small>
          </p>

          <div className="d-flex justify-content-between mb-2">
            <small>Views: {views}</small>
            <small>Bookmarks: {bookmarks}</small>
          </div>

          <div>
            {[...new Set(tags.slice(0,3))].map((tag) => (
              <span
                key={tag}
                className="badge me-1 mb-1"
                style={{
                  backgroundColor: stringToHslColor(tag, 70, 40),
                  color: '#ffffff',
                }}
              >
                {truncateString(tag, 10)}
              </span>
            ))} {(tags.length > 3 && ('...'))}
          </div>
        </div>
      </Link>
    </Card>
  );
};

export default WordCloudCard;
