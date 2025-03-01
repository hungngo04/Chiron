"use client";

import React, { useState, useEffect, useRef } from "react";
import { ClipLoader } from "react-spinners";
import "./UploadMaterial.css";

interface FileItem {
  id: number;
  name: string;
  type: string;
  path: string;
  file?: File;
}

interface Class {
  class_id: string;
  class_name: string;
  description: string;
  prof_id: string;
  students: string[]; // List of student IDs
  materials: string[]; // List of material IDs
}

const UploadMaterial = () => {
  const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
  const [selectedClass, setSelectedClass] = useState<Class>();
  const [classes, setClasses] = useState<Class[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const uploadQueue = useRef<FileItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [renamingFile, setRenamingFile] = useState<number | null>(null);
  const [renameInput, setRenameInput] = useState("");

  // Handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const filesArray: FileItem[] = Array.from(event.target.files).map(
        (file, index) => ({
          id: Date.now() + index,
          name: file.name,
          type: file.type,
          path: `./${file.name}`,
          file: file,
        })
      );

      setSelectedFiles((prevFiles) => [...prevFiles, ...filesArray]);
      uploadQueue.current = [...uploadQueue.current, ...filesArray];
    }
  };

  // Start processing the upload queue
  const startUpload = () => {
    if (!uploading && uploadQueue.current.length > 0) {
      setUploading(true);
      alert(`File uploading! You may leave this page.`);
    }
  };

  // Load in professor's classes
  // TODO: Replace these with compound routes
  useEffect(() => {
    const loadClasses = async () => {
      try {
        // Fetch user details
        const meResponse = await fetch("http://localhost:8000/auth/me", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (!meResponse.ok) throw new Error("Failed to fetch user data.");
        const meData = await meResponse.json();
        const username = meData.username;

        const profResponse = await fetch(
          `http://localhost:8000/mongo_db/professors/username/${username}`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );

        if (!profResponse.ok) throw new Error("Failed to fetch prof object.");

        const profData = await profResponse.json();
        const profID = profData.prof_id;

        const classesResponse = await fetch(
          `http://localhost:8000/mongo_db/professors/${profID}/classes`,
          {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
          }
        );

        if (!classesResponse.ok) throw new Error("Failed to fetch classes.");

        const classesData = await classesResponse.json();

        setClasses(classesData);
        if (classesData.length > 0) {
          setSelectedClass(classesData[0].class_id); // Set the first class as selected
        }
      } catch (error) {
        console.log(error);
      }
    };

    loadClasses();
  }, []);

  // Background upload process
  useEffect(() => {
    if (!uploading) return;
    if (uploadQueue.current.length === 0) {
      setUploading(false);
      return;
    }

    const uploadNextFile = async () => {
      const fileItem = uploadQueue.current.shift();
      if (!fileItem || !fileItem.file) return;

      try {
        // Fetch user details
        const meResponse = await fetch("http://localhost:8000/auth/me", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });

        if (!meResponse.ok) throw new Error("Failed to fetch user role.");
        const meData = await meResponse.json();
        const username = meData.username;

        if (!username) throw new Error("Invalid user data: missing username.");

        const uuid = crypto.randomUUID();
        const materialId = `${fileItem.name}_${uuid}`;

        // Upload file to S3
        const formDataS3 = new FormData();
        formDataS3.append("file", fileItem.file);
        formDataS3.append("file_name", `${materialId}`);
        formDataS3.append(
          "file_extension",
          fileItem.file.name.split(".").pop() || ""
        );
        formDataS3.append("folder", `${username}/${selectedClass?.class_name}`);
        formDataS3.append("collect_name", `${username}`);

        const responseS3 = await fetch("http://localhost:8000/wasabi/", {
          method: "POST",
          body: formDataS3,
          credentials: "include",
        });

        if (!responseS3.ok)
          throw new Error(`Failed to upload ${fileItem.name} to S3.`);

        // Upload metadata to MongoDB
        const formDataMongo = {
          material_id: `${materialId}`,
          original_name: `${fileItem.name}`,
          qdrant_collection_name: `${username}`,
          s3_path: `${username}/${selectedClass?.class_name}`,
        };

        const responseMongo = await fetch(
          "http://localhost:8000/mongo_db/materials/",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formDataMongo),
            credentials: "include",
          }
        );

        if (!responseMongo.ok)
          throw new Error(`Failed to upload ${fileItem.name} metadata.`);

        // Update materials in classes collection in MongoDB
        const updateClassResponse = await fetch(
          `http://localhost:8000/mongo_db/classes/${selectedClass?.class_id}/materials`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ material_id: `${materialId}` }),
            credentials: "include",
          }
        );

        if (!updateClassResponse.ok)
          throw new Error(`Failed to update class materials.`);

        console.log(`Uploaded ${fileItem.name} successfully!`);
      } catch (error) {
        console.error("Error uploading file:", error);
      }

      setTimeout(uploadNextFile, 1000);
    };

    uploadNextFile();
  }, [uploading]);

  // ✅ Handle Rename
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

  // ✅ Handle File Deletion
  const deleteFile = (id: number) => {
    setSelectedFiles((prevFiles) => prevFiles.filter((file) => file.id !== id));
    uploadQueue.current = uploadQueue.current.filter((file) => file.id !== id);
  };

  // ✅ File Type Icons
  const getFileIcon = (type: string) => {
    if (type.includes("pdf")) return "📕"; // PDF
    if (type.includes("doc") || type.includes("docx")) return "📄"; // Word
    if (type.includes("ppt") || type.includes("pptx")) return "📊"; // PowerPoint
    if (type.includes("mp4") || type.includes("video")) return "🎬"; // Video
    if (type.includes("image")) return "🖼️"; // Image
    return "📁"; // Default Folder
  };

  return (
    <div className="upload-material-container">
      {/* ✅ Left Panel - Uploaded Files */}
      <div className="left-panel">
        <h3 className="panel-title">Files (Double-click to rename)</h3>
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
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        saveRename(file.id);
                      }
                    }}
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
                <button
                  className="delete-btn"
                  onClick={() => deleteFile(file.id)}
                >
                  ❌
                </button>
              </div>
            ))
          ) : (
            <p className="no-files">No files uploaded yet.</p>
          )}
        </div>
      </div>

      {/* ✅ Right Panel - Upload Section */}
      <div className="right-panel">
        <h2 className="upload-title">Upload new material</h2>

        {/* ✅ Class Selection Dropdown */}
        <label className="input-label">Class</label>
        <select
          className="dropdown"
          value={selectedClass?.class_id}
          onChange={(e) =>
            setSelectedClass(classes.find((c) => c.class_id === e.target.value))
          }
        >
          {classes.map((c) => (
            <option key={c.class_id} value={c.class_id}>
              {c.class_name}
            </option>
          ))}
        </select>

        {/* ✅ File Drop Area */}
        <div
          className={`drop-zone ${isDragging ? "dragging" : ""}`}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFileChange({
              target: { files: e.dataTransfer.files },
            } as React.ChangeEvent<HTMLInputElement>);
          }}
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
              accept=".pdf,.docx,.pptx"
              hidden
            />
          </label>
        </div>

        <button
          className="upload-btn"
          onClick={startUpload}
          disabled={uploading || uploadQueue.current.length === 0}
        >
          {uploading ? (
            <ClipLoader color="#ffffff" size={20} />
          ) : (
            "Upload Material"
          )}
        </button>
      </div>
    </div>
  );
};

export default UploadMaterial;
