"use client";

import React, { useEffect, useState } from "react";
import styles from "./MaterialList.module.css";
import { apiUrl } from "@/app/RootLayout";
import PDFViewer from "../pdf-viewer/PDFViewer";

interface ClassInfo {
  class_id: string;
  class_name: string;
}

interface MaterialInfo {
  material_id: string;
  original_name: string;
  s3_path: string;
}

const MaterialList = () => {
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
  const [materials, setMaterials] = useState<MaterialInfo[]>([]);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialInfo | null>(
    null
  );
  const [pdfUrl, setPdfUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [userUsername, setUserUsername] = useState<string | null>(null);
  const [userRole, setUserRole] = useState("");
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // Fetch user information
  const fetchUserInfo = async () => {
    try {
      const response = await fetch(`${apiUrl}/auth/me`, {
        method: "GET",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) return null;
      return await response.json();
    } catch {
      return null;
    }
  };

  // Fetch classes for the logged-in user
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const userData = await fetchUserInfo();
      if (!userData || !userData.username) {
        setLoading(false);
        return;
      }
      console.log(userData);

      setUserUsername(userData.username);
      setUserRole(userData.role);

      try {
        let response;

        if (userData.role === "student") {
          response = await fetch(
            `${apiUrl}/mongo_db/compound/class_list/student/${userData.username}`,
            { method: "GET", credentials: "include" }
          );
        } else if (userData.role === "professor") {
          response = await fetch(
            `${apiUrl}/mongo_db/compound/class_list/prof/${userData.username}`,
            { method: "GET", credentials: "include" }
          );
          console.log("fetching prof");
        } else {
          throw new Error("Invalid user role");
        }

        if (!response.ok) throw new Error("Failed to fetch classes");

        const data = await response.json();
        setClasses(data);
      } catch {
        setClasses([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Fetch materials when a class is selected
  const handleClassClick = async (classInfo: ClassInfo) => {
    setSelectedClass(classInfo);
    setMaterials([]);
    setSelectedMaterial(null);

    try {
      if (!userUsername) return;

      let response;

      if (userRole == "student") {
        response = await fetch(
          `${apiUrl}/mongo_db/compound/material_list/student/${userUsername}/${classInfo.class_id}`,
          { method: "GET", credentials: "include" }
        );
      } else if (userRole == "professor") {
        response = await fetch(
          `${apiUrl}/mongo_db/compound/material_list/professor/${userUsername}/${classInfo.class_id}`,
          { method: "GET", credentials: "include" }
        );
      } else {
        throw new Error("Invalid user role");
      }

      if (!response.ok) throw new Error("Failed to fetch materials");

      const materialsData: MaterialInfo[] = await response.json();

      materialsData.sort((a, b) =>
        a.original_name.localeCompare(b.original_name, undefined, {
          sensitivity: "base",
        })
      );
      setMaterials(materialsData);
    } catch {
      setMaterials([]);
    }
  };

  // Handle material selection
  const handleMaterialClick = async (material: MaterialInfo) => {
    setSelectedMaterial(material);
    setPdfLoading(true);
    setPdfError(null);
    setPdfUrl(""); // Clear existing PDF URL

    try {
      const url = `${apiUrl}/file_loader/${material.s3_path}`;

      // Check if the PDF is available before showing it
      const response = await fetch(url, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch PDF: ${response.status}`);
      }

      // PDF is available, set the URL
      setPdfUrl(url);
    } catch (error) {
      console.error("Error fetching PDF:", error);
      setPdfError(
        error instanceof Error ? error.message : "Failed to load PDF"
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const filteredClasses = classes.filter((c) =>
    c.class_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={styles.container}>
      {/* Left Sidebar */}
      <div className={styles.sidebar}>
        <h3 className={styles.title}>Class Materials</h3>

        {/* Search Bar */}
        <input
          type="text"
          placeholder="Search classes..."
          className={styles.searchInput}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {/* Class List */}
        {loading ? (
          <div className={styles.loading}>Loading classes...</div>
        ) : (
          <ul className={styles.classList}>
            {filteredClasses.map((classInfo) => (
              <li
                key={classInfo.class_id}
                className={`${styles.classItem} ${selectedClass?.class_id === classInfo.class_id
                    ? styles.active
                    : ""
                  }`}
                onClick={() => handleClassClick(classInfo)}
              >
                {classInfo.class_name}
              </li>
            ))}
          </ul>
        )}

        {/* Material List */}
        {selectedClass && (
          <>
            <h4 className={styles.subtitle}>Materials</h4>
            <ul className={styles.materialList}>
              {materials.length > 0 ? (
                materials.map((material) => (
                  <li
                    key={material.material_id}
                    className={`${styles.materialItem} ${selectedMaterial?.material_id === material.material_id
                        ? styles.active
                        : ""
                      }`}
                    onClick={() => handleMaterialClick(material)}
                  >
                    <span className={styles.truncate}>
                      {material.original_name}
                    </span>
                  </li>
                ))
              ) : (
                <p>No materials found for this class.</p>
              )}
            </ul>
          </>
        )}
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* <span className={styles.materialCount}>
          {selectedClass
            ? `${materials.length} materials found`
            : `${classes.length} classes`}
        </span> */}

        {/* PDF Viewer */}
        {selectedMaterial && (
          <div className={styles.pdfViewerContainer}>
            <h2 className={styles.truncate}>
              {selectedMaterial.original_name}
            </h2>
            <div className={styles.pdfViewer}>
              {pdfLoading ? (
                <div className={styles.loading}>Loading PDF...</div>
              ) : pdfError ? (
                <div className={styles.error}>{pdfError}</div>
              ) : pdfUrl ? (
                <PDFViewer
                  fileUrl={pdfUrl}
                  documentName={selectedMaterial.original_name}
                  toolResultsContent={null}
                  highlightAreas={[]}
                  pageJumpNumber={1}
                  jumpTrigger={0}
                  onPageSizeChange={() => { }}
                />
              ) : (
                <div>PDF not available</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MaterialList;
