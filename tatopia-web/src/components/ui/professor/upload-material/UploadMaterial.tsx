"use client";

import { useState } from "react";
import "./UploadMaterial.css"; // Import the CSS file

export default function UploadMaterial() {
  const [fileName, setFileName] = useState("");
  const [week, setWeek] = useState("Week 1");
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      setFile(event.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file to upload.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("file_name", fileName);

    try {
      const response = await fetch("http://localhost:8000/upload_material/", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        alert(`File uploaded successfully! ${data.details}`);
      } else {
        alert("Failed to upload file.");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Error uploading file.");
    }
  };

  return (
    <div className="upload-container">
      <h2>
        Upload New Material for{" "}
        <span className="text-blue">{"{INSERT CLASS NAME}"}</span>
      </h2>

      <label className="label">FILE NAME</label>
      <input
        type="text"
        className="input"
        placeholder="Enter file name"
        value={fileName}
        onChange={(e) => setFileName(e.target.value)}
      />

      <label className="label">WEEK</label>
      <select
        className="select"
        value={week}
        onChange={(e) => setWeek(e.target.value)}
      >
        <option value="Week 1">Week 1</option>
        <option value="Week 2">Week 2</option>
        <option value="Week 3">Week 3</option>
      </select>

      <div className="upload-box">
        <p>Choose a file or drag & drop it here</p>
        <p className="upload-info">
          PDF, EPUB, DOCX, DOC, and MP4 formats, up to 50MB
        </p>
        <input
          type="file"
          accept=".pdf,.epub,.docx,.doc,.mp4"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          className="upload-button"
          onClick={() =>
            document
              .querySelector<HTMLInputElement>('input[type="file"]')
              ?.click()
          }
        >
          Browse File
        </button>
      </div>

      {file && <p className="selected-file">Selected File: {file.name}</p>}

      <button className="upload-button" onClick={handleUpload}>
        Upload Material
      </button>
    </div>
  );
}
