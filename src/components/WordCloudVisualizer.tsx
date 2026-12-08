'use client';

import { useEffect, useState } from 'react';
import { Card, Col, Container, Row } from 'react-bootstrap';
import { Wordcloud } from '@visx/wordcloud';
import { Text } from '@visx/text';
import { scaleLinear, scaleLog } from '@visx/scale';
import { Word } from '@prisma/client';
import { usePathname } from 'next/navigation';
import { revalidatepage } from '@/lib/dbActions';

const fixedRotate = () => 0;

function createSeededRandom(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WordCloudVisualizer = ({
  FormattedWordCloudData,
  sizing,
  seed,
  viewWidth = 400,
  viewHeight = 400,
  editable = true,
  disablelinks = false,
  color,
}: {
  FormattedWordCloudData: Word[];
  sizing: number;
  seed: number;
  viewWidth?: number;
  viewHeight?: number;
  editable?: boolean;
  disablelinks?: boolean;
  color: string;
}) => {
  const [viewseed, setViewseed] = useState<number>(seed);
  const [viewsize, setViewsize] = useState<number>(sizing);
  const values = FormattedWordCloudData.map((w) => w.value);
  const min = values.length ? Math.max(1, Math.min(...values)) : 1;
  const max = values.length ? Math.max(min, Math.max(...values)) : 1;

  const minSize = 24 * viewsize;
  const maxSize = 72 * viewsize;

  const fontScale = scaleLog({
    domain: [min, max],
    range: [minSize, maxSize],
  });

  const colorScale = scaleLinear<string>({
    domain: [minSize, maxSize],
    range: [color, '#ffffff'],
    clamp: true,
  });

  // revalidating to prevent cloud reshuffle on comments and bookmarks
  const currentPath = usePathname();
  useEffect(() => {
    revalidatepage(currentPath);
  }, [currentPath]);

  return (
    <Container>
      <Card className='darkcard2'>
        <Container
          style={{
            width: `${viewWidth}px`,
            height: `${viewHeight}px`,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {FormattedWordCloudData.length > 0 && (
            <Wordcloud
              //key={cloudKey}
              words={FormattedWordCloudData}
              width={viewWidth * 0.9}
              height={viewHeight * 0.9}
              fontSize={(datum) => fontScale(Math.max(1, datum.value))}
              fontWeight="normal"
              font="Arial"
              padding={4}
              spiral="archimedean"
              rotate={fixedRotate}
              random={createSeededRandom(viewseed)}
            >
              {(cloudWords) =>
                cloudWords.map((word) => {
                  const w = word as typeof word & { annotation?: string | null };
                  const wordtext = (
                    <Text
                      key={w.text}
                      textAnchor="middle"
                      verticalAnchor="middle"
                      dominantBaseline="ideographic"
                      transform={`translate(${w.x}, ${w.y}) rotate(${w.rotate ?? 0})`}
                      fontSize={w.size}
                      fontFamily={w.font}
                      fill={colorScale(w.size ?? minSize)}
                    >
                      {w.text}
                    </Text>
                  )
                  if (disablelinks) {
                    return wordtext;
                  } else {
                    return(
                      <a
                        key={w.text}
                        href={`https://google.com/search?q=${encodeURIComponent(
                          w.annotation?.trim() ? w.annotation : `definition of ${w.text?.toLowerCase()}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ cursor: 'pointer', textDecoration: 'none' }}
                      >
                        {wordtext}
                      </a>
                    )
                  }
                })
              }
            </Wordcloud>
          )}
        </Container>
        <Container>
          {editable && (
            <Row className='justify-content-start'>
              <Col xs="auto">
                <label 
                  htmlFor="my-slider" 
                  style={{minWidth: '90px'}}
                  >Seed: {viewseed}</label>
                <input
                  id="my-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={viewseed}
                  onChange={(e) => setViewseed(Number(e.target.value))}
                  style={{accentColor: color, backgroundColor: '#0000'}}
                />
              </Col>
              <Col>
                <label 
                  htmlFor="my-slider" 
                  style={{minWidth: '90px'}}
                  >Scale: {viewsize}</label>
                <input
                  id="my-slider"
                  type="range"
                  min={0.1}
                  max={5.0}
                  step={0.01}
                  value={viewsize}
                  onChange={(e) => setViewsize(Number(e.target.value))}
                  style={{accentColor: color, backgroundColor: '#0000'}}
                />
              </Col>
            </Row>
          )}
          
        </Container>
      </Card>
    </Container>
  );
};

export default WordCloudVisualizer;
