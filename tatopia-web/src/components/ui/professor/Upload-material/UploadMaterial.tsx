"use client";

import React, { useState } from "react";
import { ClipLoader } from "react-spinners";
import "./UploadMaterial.css";

interface FileItem {
  id: number;
  name: string;
  type: string;
  path: string;
  file?: File;
}

const UploadMaterial = () => {
  const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
  const [selectedWeek, setSelectedWeek] = useState("Week 1");
  const [isDragging, setIsDragging] = useState(false);
  const [renamingFile, setRenamingFile] = useState<number | null>(null);
  const [renameInput, setRenameInput] = useState("");
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState("");

  // Handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray: FileItem[] = Array.from(event.target.files).map(
        (file, index) => ({
          id: selectedFiles.length + index,
          name: file.name,
          type: file.type,
          path: `./${file.name}`,
          file: file,
        })
      );

      setSelectedFiles((prevFiles) => [...prevFiles, ...filesArray]);
    }
  };

  // Handle Drag and Drop
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files) {
      const filesArray: FileItem[] = Array.from(event.dataTransfer.files).map(
        (file, index) => ({
          id: selectedFiles.length + index,
          name: file.name,
          type: file.type,
          path: `./${file.name}`,
          file: file,
        })
      );

      setSelectedFiles((prevFiles) => [...prevFiles, ...filesArray]);
    }
  };

  // Upload selected files to backend
  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      alert("Please select a file to upload.");
      return;
    }

    setIsUploading(true);

    try {
      for (const fileItem of selectedFiles) {
        if (!fileItem.file) continue;

        const formData = new FormData();
        formData.append("file", fileItem.file);
        formData.append("file_name", fileItem.name);
        formData.append(
          "file_extension",
          fileItem.file.name.split(".").pop() || ""
        ); // Extract extension
        formData.append("folder", `course_materials/${selectedWeek}`); // Specify folder dynamically

        const response = await fetch("http://localhost:8000/upload_material/", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          alert(`Failed to upload ${fileItem.name}.`);
        } else {
          const data = await response.json();
          console.log("Uploaded to S3:", data.details.s3_url);
        }
      }

      alert("All files uploaded successfully!");
      setSelectedFiles([]);
    } catch (error) {
      console.error("Error uploading files:", error);
      alert("Error uploading files.");
    } finally {
      setIsUploading(false);
    }
  };

  // File Type Icons
  const getFileIcon = (type: string) => {
    if (type.includes("pdf")) return "📕";
    if (type.includes("doc") || type.includes("docx")) return "📄";
    // if (type.includes("mp4")) return "🎬";
    if (type.includes("ppt") || type.includes("pptx")) return "📊"; // PowerPoint icon
    return "📁";
  };

  // Handle Rename
  const handleDoubleClick = (file: FileItem) => {
    setRenamingFile(file.id);
    setRenameInput(file.name);
  };

  const handleRenameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRenameInput(e.target.value);
  };

  const saveRename = (id: number) => {
    setSelectedFiles((prev) =>
      prev.map((file) =>
        file.id === id ? { ...file, name: renameInput } : file
      )
    );
    setRenamingFile(null);
  };

  // Handle File Preview
  const handleFileClick = (file: FileItem) => {
    setPreviewFile(file);
  };

  const closePreview = () => {
    setPreviewFile(null);
  };

  return (
    <div className="upload-material-container">
      {/* Left Panel - Uploaded Files */}
      <div className="left-panel">
        <h3 className="panel-title">Browsed files</h3>
        <div className="file-list">
          {selectedFiles.length > 0 ? (
            selectedFiles.map((file) => (
              <div key={file.id} className="file-item">
                <span className="file-icon">{getFileIcon(file.type)}</span>
                {renamingFile === file.id ? (
                  <input
                    className="rename-input"
                    value={renameInput}
                    onChange={handleRenameChange}
                    onBlur={() => saveRename(file.id)}
                    autoFocus
                  />
                ) : (
                  <span
                    className="file-name"
                    onDoubleClick={() => handleDoubleClick(file)}
                  >
                    {file.name}
                  </span>
                )}
              </div>
            ))
          ) : (
            <p className="no-files">No files uploaded yet.</p>
          )}
        </div>
      </div>

      {/* Right Panel - Upload Section */}
      <div className="right-panel">
        <h2 className="upload-title">
          Upload new material for <strong>CSCI 311</strong>
        </h2>

        <label className="input-label">File Name</label>
        <input
          type="text"
          placeholder="Enter file name"
          className="text-input"
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
        />

        <label className="input-label">Week</label>
        <select
          className="dropdown"
          value={selectedWeek}
          onChange={(e) => setSelectedWeek(e.target.value)}
        >
          <option>Week 1</option>
          <option>Week 2</option>
          <option>Week 3</option>
        </select>

        <div
          className={`drop-zone ${isDragging ? "dragging" : ""}`}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onDragEnter={() => setIsDragging(true)}
          onDragLeave={() => setIsDragging(false)}
        >
          <p className="drop-text">Choose a file or drag & drop it here</p>
          <label className="browse-btn">
            Browse File
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              accept=".pdf,.epub,.docx,.doc,.ppt,.pptx"
              hidden
            />
          </label>
        </div>

        <button
          className="upload-btn"
          onClick={handleUpload}
          disabled={isUploading}
        >
          {isUploading ? (
            <ClipLoader color="#ffffff" size={20} />
          ) : (
            "Upload Material"
          )}
        </button>

        {/* Display uploaded files like Google Drive folders */}
        <div className="google-drive-layout">
          {selectedFiles.map((file) => (
            <div
              key={file.id}
              className="file-folder"
              onClick={() => handleFileClick(file)}
            >
              <span className="file-icon-large">{getFileIcon(file.type)}</span>
              <span className="file-label">{file.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Screen File Preview */}
      {previewFile && (
        <div className="file-preview-overlay" onClick={closePreview}>
          <div className="file-preview">
            <h2>{previewFile.name}</h2>
            <p>Preview of {previewFile.name}</p>
            <button onClick={closePreview}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadMaterial;
