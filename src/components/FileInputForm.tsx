"use client";

import { useState, ChangeEvent, useRef } from "react";
import {FileText} from "lucide-react";

export default function MultiTxtUploader() {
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
    console.log("Names:", names);
    console.log("Contents:", contents);
    // Example: Calling a Next.js Server Action or API route
    // await myServerAction(names, contents);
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
    <div>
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
        <div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="btn btn-success"
            style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
            >
            {isSubmitting ? "Processing..." : "Process Files"}
            </button>
        
            <button
            type="button"
            onClick={handleClear}
            disabled={isSubmitting}
            className="btn btn-danger"
            style={{ padding: "0.5rem 1rem", cursor: "pointer" }}
            >
            Clear Files
            </button>
        </div>
      )}
    </div>
  );
}
