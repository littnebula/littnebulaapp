'use client';

import { useCallback, useMemo, useState } from 'react';
import { Card, Col, Container, Row } from 'react-bootstrap';
import { Wordcloud } from '@visx/wordcloud';
import { Text } from '@visx/text';
import { scaleLinear, scaleLog } from '@visx/scale';
import { Word } from '@prisma/client';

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

  // Create a primitive string key from the array's core values
  const wordsSignature = FormattedWordCloudData.map(
    (w) => `${w.id}:${w.text}:${w.value}`
  ).join('|');

  // Keep the exact same array reference unless the signature changes
  const stableWords = useMemo(
    () => FormattedWordCloudData,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [wordsSignature]
  );

  // 2. Memoize scales and fontSize callback
  const { minSize, fontScale, colorScale } = useMemo(() => {
    const values = stableWords.map((w) => w.value);
    const min = values.length ? Math.max(1, Math.min(...values)) : 1;
    const max = values.length ? Math.max(min, Math.max(...values)) : 1;

    const computedMin = 24 * viewsize;
    const computedMax = 72 * viewsize;

    return {
      minSize: computedMin,
      fontScale: scaleLog({
        domain: [min, max],
        range: [computedMin, computedMax],
      }),
      colorScale: scaleLinear<string>({
        domain: [computedMin, computedMax],
        range: [color, '#ffffff'],
        clamp: true,
      }),
    };
  }, [stableWords, viewsize, color]);

  const getFontSize = useCallback(
    (datum: Word) => fontScale(Math.max(1, datum.value)),
    [fontScale]
  );

  // 3. Memoize the seeded PRNG so it only resets when viewseed changes
  const randomGenerator = useMemo(() => createSeededRandom(viewseed), [viewseed]);

  return (
    <Container>
      <Card className="darkcard2">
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
          {stableWords.length > 0 && (
            <Wordcloud
              words={stableWords}
              width={viewWidth * 0.9}
              height={viewHeight * 0.9}
              fontSize={getFontSize}
              fontWeight="normal"
              font="Arial"
              padding={4}
              spiral="archimedean"
              rotate={fixedRotate}
              random={randomGenerator}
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
                  );

                  if (disablelinks) {
                    return wordtext;
                  }

                  return (
                    <a
                      key={w.text}
                      href={`https://google.com/search?q=${encodeURIComponent(
                        w.annotation?.trim()
                          ? w.annotation
                          : `definition of ${w.text?.toLowerCase()}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ cursor: 'pointer', textDecoration: 'none' }}
                    >
                      {wordtext}
                    </a>
                  );
                })
              }
            </Wordcloud>
          )}
        </Container>

        {editable && (
          <Container>
            <Row className="justify-content-start">
              <Col xs="auto">
                <label htmlFor="seed-slider" style={{ minWidth: '90px' }}>
                  Seed: {viewseed}
                </label>
                <input
                  id="seed-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={viewseed}
                  onChange={(e) => setViewseed(Number(e.target.value))}
                  style={{ accentColor: color, backgroundColor: '#0000' }}
                />
              </Col>
              <Col>
                <label htmlFor="scale-slider" style={{ minWidth: '90px' }}>
                  Scale: {viewsize}
                </label>
                <input
                  id="scale-slider"
                  type="range"
                  min={0.1}
                  max={5.0}
                  step={0.01}
                  value={viewsize}
                  onChange={(e) => setViewsize(Number(e.target.value))}
                  style={{ accentColor: color, backgroundColor: '#0000' }}
                />
              </Col>
            </Row>
          </Container>
        )}
      </Card>
    </Container>
  );
};

export default WordCloudVisualizer;
