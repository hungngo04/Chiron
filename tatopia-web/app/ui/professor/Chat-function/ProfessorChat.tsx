"use client";
import React, { useState } from "react";
import "./ProfessorChat.css";

interface Prompt {
  id: number;
  title: string;
  description: string;
  tags: string[];
}

const ProfessorChat = () => {
  const [activeTab, setActiveTab] = useState<"My Prompts" | "Models">("My Prompts");
  const [instructions, setInstructions] = useState<Prompt[]>([
    // Default items
    { id: 1,  title: "Instruction 1",  description: "Description 1",  tags: ["Development"] },
    { id: 2,  title: "Instruction 2",  description: "Description 2",  tags: ["Data Science"] },
    { id: 3,  title: "Instruction 3",  description: "Description 3",  tags: ["Machine Learning"] },
    { id: 4,  title: "Instruction 4",  description: "Description 4",  tags: ["Backend"] },
    { id: 5,  title: "Instruction 5",  description: "Description 5",  tags: ["Frontend"] },
    { id: 6,  title: "Instruction 6",  description: "Description 6",  tags: ["UI/UX"] },
    { id: 7,  title: "Instruction 7",  description: "Description 7",  tags: ["Database"] },
    { id: 8,  title: "Instruction 8",  description: "Description 8",  tags: ["DevOps"] },
    { id: 9,  title: "Instruction 9",  description: "Description 9",  tags: ["Cloud"] },
    { id: 10, title: "Instruction 10", description: "Description 10", tags: ["Security"] },
    { id: 11, title: "Instruction 11", description: "Description 11", tags: ["QA Testing"] },
    { id: 12, title: "Instruction 12", description: "Description 12", tags: ["Project Mgmt"] },
    // Add more if needed...
  ]);

  // “Show all” toggles for the prompt library vs. main content
  const [showAllLeft, setShowAllLeft] = useState(false);
  const [showAllMain, setShowAllMain] = useState(false);

  // For inline editing
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editTags, setEditTags] = useState("");

  /* ------------------------------ Left Pane --------------------------------*/

  const handleTabClick = (tab: "My Prompts" | "Models") => setActiveTab(tab);

  // Toggle the number of prompts shown in the left pane
  const toggleShowAllLeft = () => setShowAllLeft(!showAllLeft);

  // Add new prompt
  const addInstruction = () => {
    const newInstr: Prompt = {
      id: instructions.length + 1,
      title: `Instruction ${instructions.length + 1}`,
      description: "Newly added instruction text.",
      tags: ["Development"],
    };
    setInstructions([...instructions, newInstr]);
  };

  // Delete prompt
  const deletePrompt = (id: number) => {
    setInstructions(instructions.filter((inst) => inst.id !== id));
  };

  // Start editing a prompt
  const startEdit = (inst: Prompt) => {
    setEditingId(inst.id);
    setEditTitle(inst.title);
    setEditDesc(inst.description);
    setEditTags(inst.tags.join(", "));
  };

  // Save the edited prompt
  const saveEdit = (id: number) => {
    setInstructions((prev) =>
      prev.map((inst) =>
        inst.id === id
          ? {
              ...inst,
              title: editTitle,
              description: editDesc,
              tags: editTags
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean),
            }
          : inst
      )
    );
    setEditingId(null);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingId(null);
  };

  // For the left pane, only show 3 by default, unless “showAllLeft” is true
  const displayedLeftPrompts = showAllLeft ? instructions : instructions.slice(0, 3);

  /* ------------------------------ Main Content ------------------------------*/

  // Only show 10 by default; if “showAllMain” is true, show them all
  const displayedMainPrompts = showAllMain ? instructions : instructions.slice(0, 10);

  // Toggle the “showAllMain” for the big list
  const toggleShowAllMain = () => setShowAllMain(!showAllMain);

  return (
    <div className="professor-chat">
      {/* Prompt Library (Left Pane) */}
      <div className="prompt-library">
        <h3 className="prompt-library-title">Prompt Library</h3>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === "My Prompts" ? "active" : ""}`}
            onClick={() => handleTabClick("My Prompts")}
          >
            My Prompts
          </button>
          <button
            className={`tab ${activeTab === "Models" ? "active" : ""}`}
            onClick={() => handleTabClick("Models")}
          >
            Models
          </button>
        </div>

        {/* Search */}
        <div className="prompt-search">
          <input type="text" placeholder="Search your prompts..." />
        </div>

        {/* Prompt List */}
        <ul className="prompt-list">
          {displayedLeftPrompts.map((inst) => (
            <li key={inst.id} className="prompt-item">
              {editingId === inst.id ? (
                <div className="edit-fields">
                  <input
                    className="edit-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                  />
                  <textarea
                    className="edit-input"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                  />
                  <input
                    className="edit-input"
                    value={editTags}
                    onChange={(e) => setEditTags(e.target.value)}
                  />
                </div>
              ) : (
                <span>{inst.title}</span>
              )}

              <div className="prompt-actions">
                {editingId === inst.id ? (
                  <>
                    <button className="save-btn" onClick={() => saveEdit(inst.id)}>
                      Save
                    </button>
                    <button className="cancel-btn" onClick={cancelEdit}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button className="edit-btn" onClick={() => startEdit(inst)}>
                      Edit
                    </button>
                    <button className="delete-btn" onClick={() => deletePrompt(inst.id)}>
                      Delete
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* Buttons below the list */}
        <button className="add-new-btn" onClick={addInstruction}>
          + Add New
        </button>

        {instructions.length > 3 && (
          <button className="more-btn" onClick={toggleShowAllLeft}>
            {showAllLeft ? "Show Less" : "More"}
          </button>
        )}
      </div>

      {/* Main Content (Right Pane) */}
      <div className="main-content">
        <h1>Instruction Analysis</h1>

        {displayedMainPrompts.map((inst) => (
          <div key={inst.id} className="instruction">
            <h3>{inst.title}</h3>
            <p>{inst.description}</p>
            <div className="instruction-tags">
              {inst.tags.map((tag, i) => (
                <span key={i} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}

        {instructions.length > 10 && (
          <button className="more-btn" onClick={toggleShowAllMain}>
            {showAllMain ? "Show Less" : "More"}
          </button>
        )}

        <button className="add-instruction-btn" onClick={addInstruction}>
          + Add Instruction
        </button>
      </div>
    </div>
  );
};

export default ProfessorChat;
