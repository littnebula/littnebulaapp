import { Card } from 'react-bootstrap';
import Link from 'next/link';
import DynamicIcon from '@/components/DynamicIconDisplay';

type Props = {
  id: number;
  title: string;
  description: string;
  owner: string;
  views: number;
  tags: string[];
  displayColorHue: number;
  displayColorSat: number;
  displayColorLit: number;
  displayIcon: string;
};

const WordCloudCard = ({
  id,
  title,
  description,
  owner,
  views,
  tags,
  displayColorHue,
  displayColorSat,
  displayColorLit,
  displayIcon,
}: Props) => {
  const borderColor = `hsl(${displayColorHue}, ${displayColorSat}%, ${displayColorLit}%)`;

  return (
    <Card
      className="h-100 text-light"
      style={{
        maxWidth: '400px',
        backgroundColor: 'rgba(20, 20, 20, 0.65)',
        border: '1px solid #6c757d',
        borderRadius: '0.375rem',
      }}
    >
      <Link
        href={`/examine/${id}`}
        className="text-decoration-none text-reset"
      >
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start mb-2">
            <h5 className="card-title mb-0">
              {title}
            </h5>

            <span style={{ color: borderColor, flexShrink: 0, marginLeft: '8px' }}>
              <DynamicIcon name={displayIcon} size={24} />
            </span>
          </div>

          <p className="card-text text-secondary">
            {description}
          </p>

          <p className="mb-2">
            <small>
              Owner: {owner}
            </small>
          </p>

          <p className="mb-2">
            <small>Views: {views}</small>
          </p>

          <div>
            {tags.map((tag) => (
              <span
                key={tag}
                className="badge bg-secondary me-1 mb-1"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Link>
    </Card>
  );
};

export default WordCloudCard;
