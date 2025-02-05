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
  ]);

  // For editing a model card
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");

  // State to keep track of selected category IDs
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);

  // For the left “Categories”
  const categories = [
    { id: 1, label: "Recall knowledge agent", count: "1.5k" },
    { id: 2, label: "Conceptual clarification agent", count: "897" },
    { id: 3, label: "Analysis reasoning agent", count: "897" },
    { id: 4, label: "Syllabus questions agent", count: "897" },
  ];

  /* ------------------------ Left Pane Handlers ------------------------- */
  const handleTabClick = (tab: "My prompts" | "Model's Selections") =>
    setActiveTab(tab);

  // Handle checkbox changes for category selection
  const handleCategoryChange = (categoryId: number, checked: boolean) => {
    setSelectedCategories((prev) =>
      checked ? [...prev, categoryId] : prev.filter((id) => id !== categoryId)
    );
  };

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
          <h2>Agent Selection</h2>
          <div className="search-bar">
            <input type="text" placeholder="Search..." />
          </div>
        </div>

        <div className="categories-container">
          <h4 className="categories-title">Added expert agents</h4>
          <div className="categories-grid">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className={`category-card ${
                  selectedCategories.includes(cat.id) ? "selected" : ""
                }`}
              >
                {/* Checkbox for selecting/deselecting the category */}
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.id)}
                  onChange={(e) =>
                    handleCategoryChange(cat.id, e.target.checked)
                  }
                />
                {/* <div className="folder-icon">📁</div> */}
                <div className="category-info">
                  <span className="category-label">{cat.label}</span>
                  {/* <span className="category-count">{cat.count}</span> */}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="create-template">Save</div>
      </div>

      {/* RIGHT COLUMN: MODEL LIST */}
      {/* <div className="model-list-column">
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
      </div> */}
    </div>
  );
};

export default ModelModification;
