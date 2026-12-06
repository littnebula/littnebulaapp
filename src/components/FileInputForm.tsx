"use client";

import { useState, ChangeEvent, useRef } from "react";
import { FileText} from "lucide-react";
import { Container, Col, Row } from "react-bootstrap";
import { uploadNewWordCloudFromFiles } from "@/lib/dbActions";

export default function MultiTxtUploader({userId, userEmail}: {userId: number, userEmail: string}) {
  const [fileContents, setFileContents] = useState<string[]>([]);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Replace this body with your Server Action, fetch call, or custom logic
  async function processFiles(names: string[], contents: string[]) {
    // console.log("Names:", names);
    // console.log("Contents:", contents);
    // Example: Calling a Next.js Server Action or API route
    // await myServerAction(names, contents);
    await uploadNewWordCloudFromFiles(fileParser(names, contents), userEmail, userId)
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
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
        >
            Select Territory Data Files (.txt)
        </button>
        <a
            href="/TerritoryTemplate.txt"
            download="template_starter.txt"
            className="btn btn-primary"
            style={{width: '300px', margin: '10px'}}
            >
            Download Territory Template
        </a>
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

      {/* Submit button */}
      {fileNames.length > 0 && (
        <Container>
          <Row>
            <Col>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="btn btn-success"
                style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
                >
                {isSubmitting ? "Processing..." : "Process Files"}
              </button>
            </Col>
            <Col>
              <button
                type="button"
                onClick={handleClear}
                disabled={isSubmitting}
                className="btn btn-danger"
                style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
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
        endIndex = contents[i].indexOf(`${token}%%%`)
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
