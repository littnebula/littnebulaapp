'use client';
import { WCAnalytics } from "@/lib/WordCloudActions"
import { Col, Container, Row } from "react-bootstrap"
import PieChart, { generateCloudPieChartData } from "./PieChartComponent";
import { ChartData } from "chart.js";
import { CloudAnalytics, Word, WordCloud } from "@prisma/client";
import { generateScatterPlotData, ScatterWithTrendline } from "./ScatterPlotComponent";
import RadarChart, { generateRadarChartData, getRawTraitsData } from "./RadarChartComponent";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const tooltipBadge = (text: string | number, tltp: string, color: string) => (
  <span
    className="badge fs-6 mx-2 position-relative hover-tooltip-trigger"
    style={{ backgroundColor: color, color: "#ffffff", cursor: "help" }}
  >
    {text}
    <span
      role="tooltip"
      className="hover-tooltip-box position-absolute start-100 top-50 translate-middle-y ms-2 text-white rounded px-2 py-1 fw-normal shadow-sm"
      style={{ backgroundColor: '#000000b7' }}
    >
      {tltp}
      <span className="hover-tooltip-arrow position-absolute end-100 top-50 translate-middle-y" />
    </span>
  </span>
)

const astraScoreDescriptions: {
  focus: string[],
  variety: string[],
  complexity: string[],
  mass: string[],
  sampling: string[]
} = {
  focus: [
    "Very Low concentration or emphasis of a particular idea or set of ideas and topics, decreasing the display count may improve Focus at the cost of Sampling and Complexity",
    "Low concentration or emphasis of a particular idea or set of ideas and topics, decreasing the display count may improve Focus but not necessary",
    "Low to Average concentration or emphasis of a particular idea or set of ideas and topics",
    "Average to High concentration or emphasis of a particular idea or set of ideas and topics",
    "High concentration or emphasis of a particular idea or set of ideas and topics, increasing the display count may control Focus to ideal levels but not necessary",
  ],
  variety: [
    "Very Low Variety, certain words are overused, source text may be updated to include or synonyms to improve Variety",
    "Low Variety, certain words are overused",
    "Low to Average Variety, moderate use of different words",
    "Average to High Variety, decent use of different words",
    "High Variety, great use of different words, verging on excessive",
  ],
  complexity: [
    "Very Low Complexity, source text vocabulary may be too simplistic or restrictive, update to cater to intended audience",
    "Low Complexity, source text vocabulary may be simplistic or restrictive",
    "Low to Average Complexity, modern vocabulary seems to be employed in source text",
    "Average to High Complexity, modern vocabulary seems to be employed in source text",
    "High Complexity, greater use of large sophisticated vocabulary, may require translation to simpler modern linguistics for certain audiences",
  ],
  mass: [
    "Very Low Mass, source text may be insuffient to delivering author's message, further elaboration may be needed",
    "Low Mass, source text is concise and straightforward, though verging on deficient",
    "Low to Average Mass, concise and effective",
    "Average to High Mass, detailed and elaborate",
    "High Mass, overly verbose, may require summarizing and condensing certain section, for analysis purpose, splitting Territory into smaller sub-Territories may be preferred",
  ],
  sampling: [
    "Very Low Sampling, resulting Word Cloud is too small to adequately capture the Topic and Context present in Territory, increase display count at the cost of Focus and Complexity",
    "Low Sampling, Word Cloud may represent Territory accurately but more context may be needed, may be improved by increasing display count at the cost of Focus and Complexity",
    "Low to Average Sampling, Word Cloud effectively represents the source Text (Territory)",
    "Average to High Sampling, Word Cloud effectively represents the source Text (Territory), though verging on excessive",
    "High Sampling, bloated Word Cloud includes irrelevant or unecessary context for topics discussed in Territory, decrease display count to control oversampling",
  ]

}

const WordCloudAnalyticsPanel = ({analytics, wcdata, words}: {analytics: WCAnalytics | CloudAnalytics, wcdata: WordCloud, words: Word[]}) => {
  const [astraCollapsed, setAstraCollapsed] = useState<boolean>(true);
  const remainderCount: number = Math.max((analytics.totalwordcount -analytics.cloudtotalvalue -analytics.ignoredvaluetotal), 0);
  const remainderPercent: number = remainderCount / analytics.totalwordcount *100;

  const radardata: ChartData<"radar"> = {
    labels: ['Focus', 'Variety', 'Complexity', 'Mass', 'Sampling'],
    datasets: [ generateRadarChartData(wcdata, analytics) ],
  };
  const traitsData: number[] = getRawTraitsData(wcdata, analytics)
  const dataColor1: string = `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.4}%)`
  const dataColor2: string = `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat}% ${wcdata.displayColorLit *0.6}%)`
  const dataColor3: string = `hsl(${wcdata.displayColorHue} ${wcdata.displayColorSat *0.5}% ${wcdata.displayColorLit *0.6}%)`
  const astraDescriptWidth: number = 120;
  return (
    <Container>
      <Row>
        <Col>
          <Row>
            <p>
              Source Text Total Word Count:
              {tooltipBadge(analytics.totalwordcount, "Total word count of the original text", dataColor1)}
            </p>
          </Row>
          <Row>
            <p>
              Unique Words:
              {tooltipBadge(analytics.uniquecount, "Number of Unique words found in original text", dataColor1)}
              {tooltipBadge(`${(analytics.uniquepercent).toFixed(3)}%`, "Percentage of Unique words out of total words in source text", dataColor2)}
            </p>
          </Row>
          <Row><hr/></Row>
          <Row>
            <p>
              WordCloud Count:
              {tooltipBadge(analytics.cloudtotalvalue, "The Sum of word counts for all words in the Word Cloud", dataColor1)}
              {tooltipBadge(`${(analytics.cloudvaluepercent).toFixed(3)}%`, "Percentage of Word Cloud Total out of Source text total", dataColor2)}
            </p>
          </Row>
          <Row>
            <p>
              Ignored Words Count:
              {tooltipBadge(analytics.ignoredvaluetotal, "The absolute sum of word counts for all function / filler word ignored", dataColor1)}
              {tooltipBadge(`${(analytics.ignoredvaluepercent).toFixed(3)}%`, "Percentage of Ignored words total out of Source text total", dataColor2)}
            </p>
          </Row>
          <Row>
            <p>
              Remainder Count:
              {tooltipBadge(remainderCount, "The sum of word counts for words not ignored or in cloud", dataColor1)}
              {tooltipBadge(`${(remainderPercent).toFixed(3)}%`, "Percentage of Remainder words total out of Source text total", dataColor2)}
            </p>
          </Row>
        </Col>
        <Col>
          <PieChart data={generateCloudPieChartData(wcdata, analytics)}/>
        </Col>
      </Row>
      <Row><hr/></Row>
      <Row>
        <Col>
          <p>
            Average Cloud Word Value:
            {tooltipBadge(`${(analytics.cloudvalueavg).toFixed(3)} +/- ${(analytics.cloudvaluestd).toFixed(3)}`, 
            "The Average and Standard Deviation of Word Counts in Cloud", 
            dataColor3)}
          </p>
          <p>Average Cloud Word Length:
            {tooltipBadge(`${(analytics.cloudcharavg).toFixed(3)} +/- ${(analytics.cloudcharstd).toFixed(3)}`, 
            "The Average and Standard Deviation of Word Lengths in Cloud", 
            dataColor3)}
          </p>
        </Col>
        <Col>
          <p>
            Average Word Value:
            {tooltipBadge(`${(analytics.wordvalueavg).toFixed(3)} +/- ${(analytics.wordvaluestd).toFixed(3)}`, 
            "The Average and Standard Deviation of Word Counts in Source Text", 
            dataColor3)}
          </p>
          <p>
            Average Word Length:
            {tooltipBadge(`${(analytics.wordcharavg).toFixed(3)} +/- ${(analytics.wordcharstd).toFixed(3)}`, 
            "The Average and Standard Deviation of Word Lenghts in Source Text", 
            dataColor3)}
          </p>
        </Col>
      </Row>
      <Row><hr/></Row>
      <Row 
        className='darkcard1 d-flex mx-auto p-3 d-flex justify-content-center align-items-center flex-grow-1'
        style={{height: '480px'}}>
        <h4 className="text-center">Word Frequency Distribution In Sorted Ascending order</h4>
        <ScatterWithTrendline data={generateScatterPlotData(wcdata, words)}/>
      </Row>
      <hr />
      <Row style={{height: '500px'}} className="my-2">  
        <h4 className="text-center">Territory Astra</h4>
        <RadarChart data={radardata} showlegend={false}/>
      </Row>
      <Row>
        <Container>
          <hr/>
          <Row>
          <h3 className='px-4'>
            Astra Analysis
            <button
              className='btn'
              onClick={() => setAstraCollapsed(!astraCollapsed)}
            >
              {astraCollapsed? 
              <ChevronDown style={{color: '#ffff'}}/>
              :
              <ChevronUp style={{color: '#ffff'}}/>}
            </button>
          </h3>
          </Row>
          {!astraCollapsed && (
          <Container>
          <Row>
            <Col style={{maxWidth: `${astraDescriptWidth}px`}}>Focus ({traitsData[0].toFixed(1)}):</Col>
            <Col>
              <p>
                As a measure of the desgree of disparity between the high frequency words present in the Word Cloud, 
                Focus can be used to infer on the original text {'authors'} concentration on or divergence from a specific
                topic(s). Depending on more detailed analyses, the use of synonyms or lack thereof can also be represented
                using the Focus Attribute. <strong><em>{astraScoreDescriptions.focus[Math.floor(Math.min(traitsData[0], 4))]}</em></strong>
              </p>
            </Col>
          </Row>
          <Row>
            <Col style={{maxWidth: `${astraDescriptWidth}px`}}>Variety ({traitsData[1].toFixed(1)}):</Col>
            <Col>
              <p>
                For Territories possessing greater source text word counts, there will be a ever diminishing set
                of new words that can be added with every sentence, so the ratio of unique words to the fill text
                can only decrease. Within the average range for Mass (~2.5), an ideal Variety score should also be
                around (~2.5). A very Low Variety score indicates a lower limit on the vocabulary employed in the source text,
                while High Variety score may indicate the lack of focus on a specific topic / subjectmatter in the 
                text or text that is more of a descriptive list rather than a cohesive narrative. <strong><em>{astraScoreDescriptions.variety[Math.floor(Math.min(traitsData[1], 4))]}</em></strong>
              </p>
            </Col>
          </Row>
          <Row>
            <Col style={{maxWidth: `${astraDescriptWidth}px`}}>Complexity ({traitsData[2].toFixed(1)}):</Col>
            <Col>
              <p>
                Although a rather unsophisticated and obtuse manner of extrapolating upon the 
                level of intellectual rigor and degree of eloquence through the use elevated vocabulary, 
                measuring the common length of words used through out a text can give some insight into
                both the writing style of the author(s) and its academic value.
                A Low Complexity may indicate a overreliance on simple vocabulary, reminiscent of text
                used to teach young children and an overly High Complexity may indicate a the overuse of
                connecting symbols, compound words, and lack of abbreviations. <strong><em>{astraScoreDescriptions.complexity[Math.floor(Math.min(traitsData[2], 4))]}</em></strong>
              </p>
            </Col>
          </Row>
          <Row>
            <Col style={{maxWidth: `${astraDescriptWidth}px`}}>Mass ({traitsData[3].toFixed(1)}):</Col>
            <Col>
              <p>
                A simple measure of the length or size of a source text (Territory).
                Literature from all genres and authors can range widely in the amount of words needed to
                convey their intended ideas and experiences. With a greater focus on academic, informative, and 
                narrative based literature, Mass will be used to infer on the conciseness or effecient use of words.
                A low Mass can show that a literary work is either extremely succinct or lacknig in elaborate, and 
                conversely an overwhelming Mass could indicate repetitiveness or uncessaryily lengthy explanations. <strong><em>{astraScoreDescriptions.mass[Math.floor(Math.min(traitsData[3], 4))]}</em></strong>
              </p>
            </Col>
          </Row>
          <Row>
            <Col style={{maxWidth: `${astraDescriptWidth}px`}}>Sampling ({traitsData[4].toFixed(1)}):</Col>
            <Col>
              <p>
                Word clouds function as a visual, qualitative, representation of a given source text (Territory)
                where at the glace, the words of greater frequency are emphasized through size and or color,
                and give an impression of what topics or concepts are discussed in that text. The degree of 
                accuracy that the word cloud is able to represent the larger Territory is dependent on the 
                both the number of unique words it encompasses and the overall portion of the source text that 
                words accumulate to. A deficient Sampling is incapable of presenting the Territory with sufficient
                context while a Sampling that is too large loses the focus and conciseness that makes word clouds
                useful to begin with. <strong><em>{astraScoreDescriptions.sampling[Math.floor(Math.min(traitsData[4], 4))]}</em></strong>
              </p>
            </Col>
          </Row>
          </Container>
          )}
          
          
          <hr/>
        </Container>
      </Row>
    </Container>
  )
}

export default WordCloudAnalyticsPanel;