import React, { useState, useEffect } from 'react';
import './ClassManagement.css';

interface Class {
  class_id: string;
  class_name: string;
  description?: string;
  students?: string[];
  materials?: string[];
  prof_id?: string;
  _id?: string;
}

interface Student {
  student_id: string;
  name: string;
  email?: string;
}

const ClassManagement: React.FC = () => {
  const [username, setUsername] = useState('');
  const [, setRoles] = useState('');
  const [activeTab, setActiveTab] = useState('classes');
  const [className, setClassName] = useState('');
  const [classDescription, setClassDescription] = useState('');
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');
  const [userId, setUserId] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    if (username) {
      fetchClasses();
    }
  }, [username]);

  const fetchUser = async () => {
    try {
      const response = await fetch('http://localhost:8000/auth/me', { credentials: 'include' });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const userData = await response.json();
      console.log('Fetched user:', userData);
      console.log('Username:', userData.username); // Log the username
      setUsername(userData.username);
      setRoles(userData.role); // Store role instead of userId

      // Fetch user ID from professor endpoint
      const profResponse = await fetch(`http://localhost:8000/mongo_db/professors/username/${userData.username}`, {
        method: 'GET',
        credentials: "include",
      });
      if (!profResponse.ok) {
        throw new Error(`HTTP error! status: ${profResponse.status}`);
      }
      const profData = await profResponse.json();
      setUserId(profData.prof_id);
    } catch (error) {
      console.error('Error fetching user:', error);
      showMessage('Failed to fetch user.', 'error');
    }
  };

  const fetchClasses = async () => {
    if (!username) return; 

    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/mongo_db/compound/class_list/prof/${username}`, {
        method: 'GET',
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      console.log('Fetched classes:', data); // Debug log
      setClasses(data);
    } catch (error) {
      console.error('Error fetching classes:', error);
      showMessage('Failed to fetch classes.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClass = async () => {
    if (!className.trim()) {
      showMessage('Class name is required.', 'error');
      return;
    }

    if (!userId) {
      showMessage('User not authenticated', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/mongo_db/classes/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          class_name: className,
          description: classDescription,
          prof_id: userId
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to create class');
      }
      
      
      showMessage(`Class '${className}' created successfully.`, 'success');
      setClassName('');
      setClassDescription('');
      fetchClasses();
    } catch (error) {
      console.error('Error creating class:', error);
      showMessage('Failed to create class.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddStudent = async () => {
    if (!studentName.trim()) {
      showMessage('Student name is required.', 'error');
      return;
    }

    if (!selectedClassId) {
      showMessage('No class selected.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      // First, check if student exists or create a new one
      const studentResponse = await fetch('http://localhost:8000/mongo_db/students/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student_name: studentName,
          email: studentEmail
        }),
      });

      if (!studentResponse.ok) {
        const errorData = await studentResponse.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to create student');
      }

      const studentData = await studentResponse.json();
      const studentId = studentData.student_id;

      // Then add student to the class
      const response = await fetch(`http://localhost:8000/mongo_db/classes/${selectedClassId}/students/${studentId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to add student to class');
      }

      showMessage(`Student '${studentName}' added successfully.`, 'success');
      setStudentName('');
      setStudentEmail('');
      
      // Refresh the student list
      handleViewStudents(selectedClassId);
      
      // Also refresh the classes to update student counts
      fetchClasses();
    } catch (error) {
      console.error('Error adding student:', error);
      showMessage('Failed to add student.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveStudent = async (studentId: string) => {
    if (!selectedClassId) {
      showMessage('No class selected.', 'error');
      return;
    }

    if (!window.confirm('Are you sure you want to remove this student from the class?')) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/mongo_db/classes/${selectedClassId}/students/${studentId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to remove student from class');
      }

      showMessage('Student removed successfully.', 'success');
      
      // Refresh the student list
      handleViewStudents(selectedClassId);
      
      // Also refresh the classes to update student counts
      fetchClasses();
    } catch (error) {
      console.error('Error removing student:', error);
      showMessage('Failed to remove student.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveClass = async (classId: string) => {
    if (!window.confirm('Are you sure you want to remove this class? This action cannot be undone.')) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/mongo_db/classes/${classId}`, {
        method: 'DELETE',
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to remove class');
      }

      showMessage('Class removed successfully.', 'success');
      
      // Remove the class from our local state
      setClasses(classes.filter(c => c.class_id !== classId));
      
      // If we were viewing this class, go back to classes tab
      if (selectedClassId === classId) {
        setSelectedClassId('');
        setSelectedClass(null);
        setActiveTab('classes');
      }
    } catch (error) {
      console.error('Error removing class:', error);
      showMessage('Failed to remove class.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewStudents = async (classId: string) => {
    setIsLoading(true);
    setSelectedClassId(classId);
    
    try {
      // First, find the selected class from our classes array
      const classData = classes.find(c => c.class_id === classId);
      if (!classData) {
        throw new Error('Class not found');
      }
      setSelectedClass(classData);
      
      // If there are no students, set empty array and return early
      if (!classData.students || classData.students.length === 0) {
        setStudents([]);
        setActiveTab('students');
        return;
      }
      
      // Fetch student details for each student ID in the class
      const studentPromises = classData.students.map(async (studentId) => {
        const response = await fetch(`http://localhost:8000/mongo_db/students/${studentId}`, {
          method: 'GET',
          credentials: "include",
        });
        if (!response.ok) {
          console.error(`Failed to fetch student ${studentId}`);
          return null;
        }
        const studentData = await response.json();
        return {
          student_id: studentData.student_id,
          name: studentData.student_name || studentData.username, // Use student_name or fallback to username
          email: studentData.email
        };
      });
      
      const studentResults = await Promise.all(studentPromises);
      const validStudents = studentResults.filter(s => s !== null) as Student[];
      
      setStudents(validStudents);
      setActiveTab('students');
      
    } catch (error) {
      console.error('Error fetching students:', error);
      showMessage('Failed to fetch students.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const showMessage = (msg: string, type: 'success' | 'error' | '') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 5000);
  };

  const filteredClasses = classes.filter(cls => 
    cls.class_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="class-management">
      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'classes' ? 'active' : ''}`}
          onClick={() => setActiveTab('classes')}
        >
          Classes
        </button>
        <button 
          className={`tab ${activeTab === 'students' ? 'active' : ''}`}
          onClick={() => setActiveTab('students')}
          disabled={!selectedClassId}
        >
          Students
        </button>
        <button 
          className={`tab ${activeTab === 'create' ? 'active' : ''}`}
          onClick={() => setActiveTab('create')}
          disabled
        >
          Create Class
        </button>
        <button 
          className={`tab ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => setActiveTab('add')}
          // disabled={!selectedClassId}
          disabled
        >
          Add Student
        </button>
      </div>

      {message && (
        <div className={`message ${messageType}`}>
          {message}
        </div>
      )}

      {isLoading && (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      )}

      {activeTab === 'classes' && (
        <div className="tab-content">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search classes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          
          <h3>Your Classes</h3>
          
          {filteredClasses.length === 0 ? (
            <p className="no-data">No classes found. Create a new class to get started.</p>
          ) : (
            <div className="class-grid">
              {filteredClasses.map((cls) => (
                <div key={cls.class_id} className="class-card">
                  <h4>{cls.class_name}</h4>
                  {cls.description && <p>{cls.description}</p>}
                  <p>Students: {cls.students ? cls.students.length : 0}</p>
                  <div className="card-actions">
                    <button onClick={() => handleViewStudents(cls.class_id)}>View Students</button>
                    <button 
                      className="danger-button"
                      onClick={() => handleRemoveClass(cls.class_id)}
                      disabled
                    >
                      Remove Class
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'students' && selectedClass && (
        <div className="tab-content">
          <div className="class-header">
            <h3>Students in {selectedClass.class_name}</h3>
            <button onClick={() => setActiveTab('add')} className="add-button" disabled>
              Add student
            </button>
          </div>
          
          {students.length === 0 ? (
            <p className="no-data">No students enrolled in this class.</p>
          ) : (
            <table className="student-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.student_id}>
                    <td>{student.name}</td>
                    <td>{student.email || 'N/A'}</td>
                    <td>
                      <button 
                        className="danger-button"
                        onClick={() => handleRemoveStudent(student.student_id)}
                        disabled
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === 'create' && (
        <div className="tab-content">
          <h3>Create New Class</h3>
          <div className="form-group">
            <label>Class Name:</label>
            <input
              type="text"
              placeholder="Enter class name"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Description:</label>
            <textarea
              placeholder="Enter class description"
              value={classDescription}
              onChange={(e) => setClassDescription(e.target.value)}
              rows={4}
            />
          </div>
          <button 
            onClick={handleCreateClass}
            className="primary-button"
            disabled
          >
            Create Class
          </button>
        </div>
      )}

      {activeTab === 'add' && selectedClass && (
        <div className="tab-content">
          <h3>Add Student to {selectedClass.class_name}</h3>
          <div className="form-group">
            <label>Student Name:</label>
            <input
              type="text"
              placeholder="Enter student name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Student Email:</label>
            <input
              type="email"
              placeholder="Enter student email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
            />
          </div>
          <button 
            onClick={handleAddStudent}
            className="primary-button"
            disabled={isLoading}
          >
            Add Student
          </button>
        </div>
      )}
    </div>
  );
};

export default ClassManagement;