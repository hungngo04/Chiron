"use client";
import React, { useState } from "react";
import { ClipLoader } from "react-spinners"; // Import the spinner
import "./UploadMaterial.css";
import "../../globals.css";

interface FileItem {
  id: number;
  name: string;
  type: string;
  path: string;
}

const UploadMaterial = () => {
  const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
  const [selectedWeek, setSelectedWeek] = useState("Week 1");
  const [isDragging, setIsDragging] = useState(false);
  const [renamingFile, setRenamingFile] = useState<number | null>(null);
  const [renameInput, setRenameInput] = useState("");
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [isUploading, setIsUploading] = useState(false); // Loading state

  // Simulate file upload
  const handleUpload = (filesArray: FileItem[]) => {
    if (!Array.isArray(filesArray)) return; // Ensure it's an array
    setIsUploading(true); // Start loading
    setTimeout(() => {
      setSelectedFiles((prevFiles) => [...prevFiles, ...filesArray]); // Add files after upload completes
      setIsUploading(false); // Stop loading
    }, 3000);
  };
  
// Handle File Selection
const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  if (event.target.files) {
    const filesArray: FileItem[] = Array.from(event.target.files).map((file, index) => ({
      id: selectedFiles.length + index,
      name: file.name,
      type: file.type,
      path: `./${file.name}`,
    }));

    handleUpload(filesArray); // Pass array correctly
  }
};

  // Handle Drag and Drop
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files) {
      const filesArray: FileItem[] = Array.from(event.dataTransfer.files).map((file, index) => ({
        id: selectedFiles.length + index,
        name: file.name,
        type: file.type,
        path: `./${file.name}`,
      }));
  
      handleUpload(filesArray); // Pass array correctly
    }
  };
  
  // File Type Icons
  const getFileIcon = (type: string) => {
    if (type.includes("pdf")) return "📕"; // PDF Icon
    if (type.includes("doc") || type.includes("docx")) return "📄"; // DOCX Icon
    if (type.includes("mp4")) return "🎬"; // Video Icon
    return "📁"; // Default Icon
  };

  // Handle Rename on Double Click
  const handleDoubleClick = (file: FileItem) => {
    setRenamingFile(file.id);
    setRenameInput(file.name);
  };

  // Handle Rename Input
  const handleRenameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRenameInput(e.target.value);
  };

  // Save Renamed File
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

  // Close Preview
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
                  <span className="file-name" onDoubleClick={() => handleDoubleClick(file)}>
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
        <h2 className="upload-title">Upload new material for <strong>CSCI 311</strong></h2>

        <label className="input-label">File Name</label>
        <input type="text" placeholder="Enter file name" className="text-input" />

        <label className="input-label">Week</label>
        <select className="dropdown" value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)}>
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
            <input type="file" multiple onChange={handleFileChange} accept=".pdf,.epub,.docx,.doc,.mp4" hidden />
          </label>
        </div>

        <button className="upload-btn" onClick={handleUpload} disabled={isUploading}>
        {isUploading ? (
          <ClipLoader color="#ffffff" size={20} /> // Show spinner when loading
        ) : (
          "Upload Material"
        )}
      </button>

        {/* Display uploaded files like Google Drive folders */}
        <div className="google-drive-layout">
          {selectedFiles.map((file) => (
            <div key={file.id} className="file-folder" onClick={() => handleFileClick(file)}>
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
