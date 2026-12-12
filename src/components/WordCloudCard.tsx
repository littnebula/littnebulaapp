import { Card } from 'react-bootstrap';
import Link from 'next/link';
import DynamicIcon from '@/components/DynamicIconDisplay';
import { truncateString } from '@/lib/WordCloudActions';
import { WordCloud } from '@prisma/client';
import ReportButton from '@/components/ReportButton';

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
  wc,
  truncLimit = 32,
  tagsLimit = 3,
  currentUserId,
}: {
  wc: WordCloud;
  truncLimit?: number;
  tagsLimit?: number;
  currentUserId: number | null;
}) => {
  return (
    <Card
      className="w-100 h-100 text-light"
      style={{
        background: `linear-gradient(210deg, hsl(${wc.displayColorHue}, ${wc.displayColorSat * 0.6}%, 10%), #00000067)`,
        border: '2px solid #b9b9b9',
        borderColor: `hsl(${wc.displayColorHue}, ${(wc.displayColorSat * 0.5)}%, ${(wc.displayColorLit * 0.8)}%)`,
        borderRadius: '0.375rem',
        borderStyle: 'outset',
      }}
    >
      <Link
        href={`/examine/${wc.id}`}
        className="text-decoration-none text-reset stretched-link"
      >
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-1">
            <h5 className="card-title mb-0">
              {truncateString(wc.title, truncLimit)}
            </h5>

            <span style={{ color: 'white', flexShrink: 0, marginLeft: '8px' }}>
              <DynamicIcon name={wc.displayIcon} size={44} strokeWidth={1.6} />
            </span>
          </div>

          <p className="mb-2" style={{ color: '#b4b4b4' }}>
            <small>
              {new Intl.DisplayNames(['en'], { type: 'language' }).of(wc.language) ?? wc.language}
            </small>
          </p>

          <p className="card-text" style={{ color: '#b4b4b4' }}>
            {truncateString(wc.description, truncLimit)}
          </p>

          <div className="d-flex justify-content-between mb-2">
            <small>Views: {wc.views}</small>
            <small>Bookmarks: {wc.bookmarks}</small>
          </div>

          <div>
            {[...new Set(wc.tags.slice(0, tagsLimit))].map((tag) => (
              <span
                key={tag}
                className="badge me-1 mb-1"
                style={{
                  backgroundColor: stringToHslColor(tag, 70, 40),
                  color: '#ffffff',
                }}
              >
                {truncateString(tag, 20)}
              </span>
            ))}{' '}
            {wc.tags.length > tagsLimit && '...'}
          </div>
        </div>
      </Link>
      <div className="position-relative text-center px-3 pb-2 mt-auto">
        <div style={{ width: '24px' }} aria-hidden="true" />
        <small className="text-light-subtle d-block px-5 px-4">
          {'By: '}
          <Link
            href={`/user/${wc.creatorId}`}
            className="text-info text-decoration-none position-relative z-2 text-light"
          >
            {truncateString(wc.owner, truncLimit)}
          </Link>
        </small>
        <div
          className="position-absolute end-0 me-3"
          style={{ zIndex: 5, top: '-10px' }}
        >
          <ReportButton
            wordcloudId={wc.id}
            ownerId={wc.creatorId}
            currentUserId={currentUserId}
          />
        </div>
      </div>
    </Card>
  );
};

export default WordCloudCard;
