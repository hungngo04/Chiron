"use client";
import React, { useState } from "react";
import "./ProfessorChat.css";
import { ClipLoader } from "react-spinners";
import "./ModelModification/Model-modification.css";
import ModelModification from "./ModelModification/Model-modification";

import { apiUrl } from "@/app/RootLayout";

interface Prompt {
  id: number;
  title: string;
  description: string;
  tags: string[];
}

const ProfessorChat = () => {
  const [activeTab, setActiveTab] = useState<"My Prompts" | "Models">(
    "My Prompts"
  );
  const [instructions, setInstructions] = useState<Prompt[]>([
    {
      id: 1,
      title: "Instruction 1",
      description: "Description 1",
      tags: ["Development"],
    },
    {
      id: 2,
      title: "Instruction 2",
      description: "Description 2",
      tags: ["Data Science"],
    },
    {
      id: 3,
      title: "Instruction 3",
      description: "Description 3",
      tags: ["Machine Learning"],
    },
    {
      id: 4,
      title: "Instruction 4",
      description: "Description 4",
      tags: ["Backend"],
    },
    {
      id: 5,
      title: "Instruction 5",
      description: "Description 5",
      tags: ["Frontend"],
    },
    {
      id: 6,
      title: "Instruction 6",
      description: "Description 6",
      tags: ["UI/UX"],
    },
    {
      id: 7,
      title: "Instruction 7",
      description: "Description 7",
      tags: ["Database"],
    },
    {
      id: 8,
      title: "Instruction 8",
      description: "Description 8",
      tags: ["DevOps"],
    },
    {
      id: 9,
      title: "Instruction 9",
      description: "Description 9",
      tags: ["Cloud"],
    },
    {
      id: 10,
      title: "Instruction 10",
      description: "Description 10",
      tags: ["Security"],
    },
    {
      id: 11,
      title: "Instruction 11",
      description: "Description 11",
      tags: ["QA Testing"],
    },
    {
      id: 12,
      title: "Instruction 12",
      description: "Description 12",
      tags: ["Project Mgmt"],
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [showAllLeft, setShowAllLeft] = useState(false);
  const [showAllMain, setShowAllMain] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editTags, setEditTags] = useState("");
  const [isUploading, setIsUploading] = useState(false); // Loading state

  // New state to control adding a new prompt
  const [isAdding, setIsAdding] = useState(false);

  /* ------------------------------ Left Pane Handlers ------------------------------ */

  const handleTabClick = (tab: "My Prompts" | "Models") => {
    setActiveTab(tab);
  };

  const toggleShowAllLeft = () => setShowAllLeft(!showAllLeft);
  const toggleShowAllMain = () => setShowAllMain(!showAllMain);

  // Modify addInstruction so that it opens the input box for new prompt
  const addInstruction = () => {
    setIsAdding(true);
    setEditTitle("");
    setEditDesc("");
    setEditTags("");
  };

  const submitAgents = () => {};

  // Function to save the new prompt
  const saveNewPrompt = async () => {
    try {
      setIsUploading(true);
      const response = await fetch(`${apiUrl}/prompt_polishing`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          input_prompt: `${editDesc} agent name: ${editTitle}`,
        }),
      });

      if (!response.ok) {
        throw new Error("API call failed");
      }

      const apiResult = await response.json();
      // Extract the polished response from the API result
      const polishedResponse = apiResult.polished_response;

      const newPrompt: Prompt = {
        id: instructions.length
          ? Math.max(...instructions.map((i) => i.id)) + 1
          : 1,
        title: editTitle || `Instruction ${instructions.length + 1}`,
        description: polishedResponse, // Use the polished response from the API
        tags: editTags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      setInstructions([...instructions, newPrompt]);
      setIsAdding(false);
    } catch (error) {
      console.error("Error calling API:", error);
      // Optionally, handle the error in the UI.
    } finally {
      setIsUploading(false);
    }
  };

  // Cancel adding new prompt
  const cancelNewPrompt = () => {
    setIsAdding(false);
  };

  // Delete an instruction from the list
  const deletePrompt = (id: number) => {
    setInstructions(instructions.filter((inst) => inst.id !== id));
  };

  // Start editing an instruction
  const startEdit = (inst: Prompt) => {
    setEditingId(inst.id);
    setEditTitle(inst.title);
    setEditDesc(inst.description);
    setEditTags(inst.tags.join(", "));
  };

  // Save the edited instruction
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

  // Filter search results
  const filteredInstructions = instructions.filter((inst) =>
    inst.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const displayedLeftPrompts = showAllLeft
    ? filteredInstructions
    : filteredInstructions.slice(0, 3);
  const displayedMainPrompts = showAllMain
    ? filteredInstructions
    : filteredInstructions.slice(0, 10);

  return (
    <div className="professor-chat">
      {/* Left Pane - Prompt Library */}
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
          <input
            type="text"
            placeholder="Search your prompts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {activeTab === "My Prompts" ? (
          <>
            {/* Scrollable Prompt List */}
            <ul
              className="prompt-list"
              style={{ maxHeight: "300px", overflowY: "auto" }}
            >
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
                        <button
                          className="save-btn"
                          onClick={() => saveEdit(inst.id)}
                        >
                          Save
                        </button>
                        <button className="cancel-btn" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="edit-btn"
                          onClick={() => startEdit(inst)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => deletePrompt(inst.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </li>
              ))}

              {/* Render input fields for new prompt if adding */}
              {isAdding && (
                <li className="prompt-item">
                  <div className="edit-fields">
                    <input
                      className="edit-input"
                      placeholder="Expert agent name"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                    />
                    <textarea
                      className="edit-input"
                      placeholder="Instruction for the expert agent. We will polish it automatically"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      rows={6}
                      cols={100}
                    />
                    <input
                      className="edit-input"
                      placeholder="Tags (comma separated)"
                      value={editTags}
                      onChange={(e) => setEditTags(e.target.value)}
                    />
                  </div>
                  <div className="prompt-actions">
                    {/* <button className="save-btn" onClick={saveNewPrompt}>Save</button> */}

                    <button
                      className="save-btn"
                      onClick={saveNewPrompt}
                      disabled={isUploading}
                    >
                      {isUploading ? (
                        <ClipLoader color="blue" size={20} />
                      ) : (
                        "Save"
                      )}
                    </button>

                    <button className="cancel-btn" onClick={cancelNewPrompt}>
                      Cancel
                    </button>
                  </div>
                </li>
              )}
            </ul>

            {/* Buttons below the list */}
            {!isAdding && (
              <button className="add-new-btn" onClick={addInstruction}>
                + Add New
              </button>
            )}
            {!isAdding && (
              <button className="add-new-btn" onClick={submitAgents}>
                Submit
              </button>
            )}
            {filteredInstructions.length > 3 && (
              <button className="more-btn" onClick={toggleShowAllLeft}>
                {showAllLeft ? "Show Less" : "More"}
              </button>
            )}
          </>
        ) : (
          <ModelModification />
        )}
      </div>

      {/* Right Pane - Main Content */}
      <div className="main-content">
        {activeTab === "My Prompts" ? (
          <>
            <h1>Create expert agents</h1>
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
            {filteredInstructions.length > 10 && (
              <button className="more-btn" onClick={toggleShowAllMain}>
                {showAllMain ? "Show Less" : "More"}
              </button>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
};

export default ProfessorChat;
