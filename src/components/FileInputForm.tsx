"use client";

import { useState, ChangeEvent, useRef } from "react";
import { FileText} from "lucide-react";
import { Container, Col, Row } from "react-bootstrap";
import { uploadNewWordCloudFromFiles } from "@/lib/dbActions";
import swal from 'sweetalert';
import Form from 'react-bootstrap/Form';
import { CircleQuestionMark } from "lucide-react";


const infoTooltipBadge = (tltp: string, color: string) => (
  <span
    className="badge fs-6 mx-2 position-relative hover-tooltip-trigger"
    style={{ backgroundColor: color, color: "#ffffff", cursor: "help" }}
  >
    <CircleQuestionMark />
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

export default function MultiTxtUploader({userId, userEmail}: {userId: number, userEmail: string}) {
  const [fileContents, setFileContents] = useState<string[]>([]);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [clusterTog, setClusterTog] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [colltitle, setcolltitle] = useState<string>('New Cluster');
  const [colldesc, setcolldesc] = useState<string>('New Cluster Description');
  const [collvis, setcollvis] = useState<string>('PUBLIC');
  const [colltrends, setcolltrends] = useState<string>('CLUSTER');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);

    try {
      const contents = await Promise.all(
        fileArray.map((file) => file.text())
      );

      setFileNames(fileArray.map((file) => file.name));
      setFileContents(contents);
    } catch (error) {
      console.error("Failed to read files:", error);
    }
  };

  const handleClear = () => {
    setFileNames([]);
    setFileContents([]);
    setClusterTog(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Replace this body with your Server Action, fetch call, or custom logic
  async function processFiles(names: string[], contents: string[]) {
    let resultmessage: string = ''
    // console.log("Names:", names);
    // console.log("Contents:", contents);
    // empty input handling
    if (colltitle.trim().length === 0) { setcolltitle('New Cluster') }
    if (colldesc.trim().length === 0) { setcolldesc('New Cluster Description') }
    if (colltrends.trim().length === 0) { setcolltrends('CLUSTER') }
    
    if (clusterTog && names.length > 1) {
      resultmessage = await uploadNewWordCloudFromFiles(fileParser(names, contents), 
      userEmail, 
      userId,
      {
        title: colltitle,
        desc: colldesc,
        visib: collvis,
        trends: colltrends
      })
    } else {
      resultmessage = await uploadNewWordCloudFromFiles(fileParser(names, contents), userEmail, userId)
    }
    await swal('Results', resultmessage, 'success', {
      timer: 2000,
    });
  }

  const handleSubmit = async () => {
    if (fileContents.length === 0 || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await processFiles(fileNames, fileContents);
      // Optional: uncomment the line below to auto-clear after submitting
      handleClear();
    } catch (error) {
      console.error("Error processing files:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container
      className="p-4"
      style={{minHeight: '500px'}}
    >  
      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,text/plain"
        multiple
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

        {/* Styled Bootstrap button */}
        <button
          type="button"
          className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
          style={{
            background: `linear-gradient(180deg, #939393, #0000008a)`,
            borderColor: '#ffffff',
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          Select Territory Data Files (.txt)
        </button>
        <a
          href="/TerritoryTemplate.txt"
          download="template_starter.txt"
          className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
          style={{
            background: `linear-gradient(180deg, #0037ff, #050d318a)`,
            borderColor: '#00ddff',
          }}
        >
          Download Territory Template
        </a>
        {infoTooltipBadge("Download Template File, Insert your Data into the relevant sections (advance instructions included in file), then Select and Upload Edited Data File", "#000000")}
      {/* Display file icon and file name */}
      <ul
        style={{
            listStyle: "none",
            padding: 0,
            marginTop: "1rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
            gap: "1rem",
        }}
        >
        {fileNames.map((name, index) => (
            <li
            key={index}
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: "0.5rem",
            }}
            >
            <FileText strokeWidth={2.0} size={80} />
            <span
                style={{
                wordBreak: "break-word",
                fontSize: "0.9rem",
                }}
            >
                {name}
            </span>
            </li>
        ))}
        </ul>
      <hr/>
      {fileNames.length > 1 && (
        <Col className='mx-4'>
          <Form.Check
            type="checkbox"
            label='Cluster New Territories'
            checked={clusterTog}
            onChange={() => setClusterTog(!clusterTog)}
          />
        </Col>
      )}
      {clusterTog && fileNames.length > 1 && (
        <Container>
          <Row className='m-4' xs='auto'>
            <Form.Group>
              <Form.Label>Visibility</Form.Label>
              <Form.Select
                className='bg-dark text-light'
                defaultValue={collvis}
                onChange={(e) => setcollvis(e.target.value)}
              >
                <option value="PUBLIC">Public</option>
                <option value="RESTRICTED">Restricted</option>
                <option value="PRIVATE">Private</option>
              </Form.Select>
            </Form.Group>
          </Row>
          <Row className='m-4'>
            <Form.Group controlId="ClusterTitleInput">
              <Form.Label>Cluster Title</Form.Label>
              <Form.Control
                type="text"
                placeholder="Default: New Cluster"
                value={colltitle}
                onChange={(e) => setcolltitle(e.target.value)}
                className="bg-dark text-light"
              />
            </Form.Group>
          </Row>
          <Row className='m-4'>
            <Form.Group controlId="ClusterTitleInput">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                placeholder="Default: New Cluster Description"
                value={colldesc}
                onChange={(e) => setcolldesc(e.target.value)}
                className="bg-dark text-light"
              />
            </Form.Group>
          </Row>
          <Row className='m-4'>
            <Form.Group controlId="ClusterTitleInput">
              <Form.Label>Trend Words</Form.Label>
              <Form.Control
                type="text"
                placeholder="Default: CLUSTER"
                value={colltrends}
                onChange={(e) => setcolltrends(e.target.value)}
                className="bg-dark text-light"
              />
            </Form.Group>
          </Row>
        </Container>
      )}
      <hr/>
      {/* Submit button */}
      {fileNames.length > 0 && (
        <Container>
          <Row>
            <Col xs="auto">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
                style={{
                  background: `linear-gradient(180deg, #00ff6e, #05311b77)`,
                  borderColor: '#5eff00',
                }}
                >
                {isSubmitting ? "Processing..." : "Process Files"}
              </button>
            </Col>
            <Col>
              <button
                type="button"
                onClick={handleClear}
                disabled={isSubmitting}
                className="btn btn-gradient-grn mx-4 px-4 btn-lg my-2"
                style={{
                  background: `linear-gradient(180deg, #ffa600, #05311b77)`,
                  borderColor: '#ffc400',
                }}
                >
                Clear Files
              </button>
            </Col>
          </Row>
        </Container>
      )}
    </Container>
  );
}

interface territoryData {
    title: string,
    desc: string,
    biblio: string,
    visib: string,
    lang: string,
    tags: string,
    filter: string,
    src: string,
}


function fileParser(names: string[], contents: string[]): territoryData[] {
  const parsingtokens: string[] = [
    'title',
    'desc',
    'biblio',
    'lang',
    'visib',
    'tags',
    'filter',
    'src'
  ]
  const result: territoryData[] = []
  let startIndex: number = 0;
  let endIndex: number = 0;
  for (let i = 0; i < names.length; i++) {
    const newdata: territoryData = {
      title: names[i].trim().slice(0, -4),
      desc: 'No Description...',
      biblio: 'No Bibliography...',
      lang: 'en',
      visib: 'PRIVATE',
      filter: 'IgnoreFiller',
      tags: '',
      src: ''
    }
    parsingtokens.forEach((token) => {
      startIndex = contents[i].indexOf(`%%%${token}`);
      if (startIndex !== -1) {
        endIndex = contents[i].indexOf(`${token}%%%`, startIndex)
        if (endIndex !== -1) {
          const text: string = contents[i].slice(startIndex +token.length +3, endIndex).trim()
          if (text.length !== 0) {newdata[token as keyof territoryData] = text}
          console.log(text)
          console.log(`S:${startIndex}, E:${endIndex}`)
        }
      }
    })
    result.push(newdata);
  }
  return result;
}
