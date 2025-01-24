"use client";
import React, { useState } from "react";
import "./model-modification.css";

interface ModelItem {
  id: number;
  name: string;
  description: string;
  stats: {
    likes: string;   // e.g. "14.5K"
    date: string;    // e.g. "Jan 24, 2024"
    user: string;    // e.g. "User"
  };
}

const ModelModification: React.FC = () => {
  // Tabs on the left
  const [activeTab, setActiveTab] = useState<"My prompts" | "Model's Selections">(
    "My prompts"
  );

  // Model items on the right
  const [models, setModels] = useState<ModelItem[]>([
    {
      id: 1,
      name: "GPT - 4o",
      description:
        "Advanced language understanding and reasoning capabilities. Handles PDF text extraction and summarization.",
      stats: { likes: "14.5K", date: "Jan 24, 2024", user: "User" },
    },
    {
      id: 2,
      name: "Claude (Anthropic)",
      description: "Strong contextual understanding and long-document processing.",
      stats: { likes: "13.9K", date: "Jan 20, 2024", user: "User" },
    },
    {
      id: 3,
      name: "Gemini (Google DeepMind)",
      description: "Integrates text and image understanding for multimodal tasks.",
      stats: { likes: "8.6K", date: "Dec 19, 2023", user: "User" },
    },
    {
      id: 4,
      name: "LLaMA 2 (Meta)",
      description: "Open-source, suitable for fine-tuning with PDFs and text data.",
      stats: { likes: "4.7K", date: "Dec 2, 2023", user: "User" },
    },
    {
      id: 5,
      name: "PaLM 2 (Google)",
      description: "Multilingual and multimodal processing for reading complex documents.",
      stats: { likes: "1,256", date: "Jan 24, 2024", user: "by User" },
    },
  ]);

  // For editing a model card
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // For the left “Categories”
  const categories = [
    { id: 1, label: "ChatGPT 4.0", count: "1.5k" },
    { id: 2, label: "Claude (Anthropic)", count: "897" },
    { id: 3, label: "Gemini (Google DeepMind)", count: "693" },
    { id: 4, label: "LLaMA 2 (Meta)", count: "627" },
    { id: 5, label: "PaLM 2 (Google)", count: "502" },
    { id: 6, label: "BLIP-2 (Salesforce)", count: "488" },
    { id: 7, label: "Donut (OCR Model by NAVER)", count: "379" },
    { id: 8, label: "Tesseract OCR (Open-source)", count: "408" },
  ];

  /* ------------------------ Left Pane Handlers ------------------------- */
  const handleTabClick = (tab: "My prompts" | "Model's Selections") =>
    setActiveTab(tab);

  /* ------------------------ Right Pane Handlers ------------------------ */
  // Start editing a model
  const startEdit = (model: ModelItem) => {
    setEditingId(model.id);
    setEditName(model.name);
    setEditDesc(model.description);
  };

  // Save changes
  const saveEdit = (id: number) => {
    setModels((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, name: editName, description: editDesc }
          : m
      )
    );
    setEditingId(null);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
  };

  // Delete a model
  const deleteModel = (id: number) => {
    setModels(models.filter((m) => m.id !== id));
  };

  // Add a new model
  const addModel = () => {
    const newId = models.length ? models[models.length - 1].id + 1 : 1;
    const newModel: ModelItem = {
      id: newId,
      name: "New Model",
      description: "Newly added model description...",
      stats: { likes: "0", date: "Feb 1, 2025", user: "User" },
    };
    setModels([...models, newModel]);
    setEditingId(newId); // automatically open editing
    setEditName("New Model");
    setEditDesc("Newly added model description...");
  };

  return (
    <div className="model-modification-container">
      {/* LEFT COLUMN: PROMPT LIBRARY */}
      <div className="prompt-library">
        <div className="library-header">
          <h2>Prompt Library</h2>

          <div className="tabs">
            <button
              className={`tab ${activeTab === "My prompts" ? "active" : ""}`}
              onClick={() => handleTabClick("My prompts")}
            >
              My prompts
            </button>
            <button
              className={`tab ${
                activeTab === "Model's Selections" ? "active" : ""
              }`}
              onClick={() => handleTabClick("Model's Selections")}
            >
              Model's Selections
            </button>
          </div>

          <div className="search-bar">
            <input type="text" placeholder="Search in the community..." />
          </div>
        </div>

        <div className="categories-container">
          <h4 className="categories-title">Categories</h4>
          <div className="categories-grid">
            {categories.map((cat) => (
              <div key={cat.id} className="category-card">
                <div className="folder-icon">📁</div>
                <div className="category-info">
                  <span className="category-label">{cat.label}</span>
                  <span className="category-count">{cat.count}</span>
                </div>
                <div className="arrow-icon">→</div>
              </div>
            ))}
          </div>
        </div>

        <div className="create-template">
          Create new template
        </div>
      </div>

      {/* RIGHT COLUMN: MODEL LIST */}
      <div className="model-list-column">
        <div className="model-list-header">
          <h3>Development</h3>
          <p>List of plug-ins and integrated model</p>
        </div>

        {models.map((model) =>
          editingId === model.id ? (
            <div key={model.id} className="model-card editing">
              <div className="model-card-content">
                <input
                  className="edit-model-name"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
                <textarea
                  className="edit-model-description"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                />
              </div>
              <div className="model-card-actions">
                <button className="save-btn" onClick={() => saveEdit(model.id)}>
                  Save
                </button>
                <button className="cancel-btn" onClick={cancelEdit}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div key={model.id} className="model-card">
              <div className="model-card-content">
                <h4>{model.name}</h4>
                <p>{model.description}</p>

                <div className="model-stats">
                  <span>{model.stats.likes} </span>
                  <span>{model.stats.date} </span>
                  <span>{model.stats.user}</span>
                </div>
              </div>
              <div className="model-card-actions">
                <button
                  className="edit-btn"
                  onClick={() => startEdit(model)}
                >
                  Edit
                </button>
                <button
                  className="delete-btn"
                  onClick={() => deleteModel(model.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          )
        )}

        <div className="add-model">
          <button onClick={addModel}>+ Add Model</button>
        </div>
      </div>
    </div>
  );
};

export default ModelModification;
