import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import ReactMarkdown from 'react-markdown'; 
import { FaTrash, FaEye, FaEyeSlash, FaCopy, FaUserCircle, FaTimesCircle, FaCheckCircle, FaComments } from "react-icons/fa";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";

// Register Chart.js components
ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const TeacherDashboard = () => {
  const [file, setFile] = useState(null);
  const [semester, setSemester] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadedResults, setUploadedResults] = useState([]);
  const [chartData, setChartData] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAllResults, setShowAllResults] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [uploadIDToDeleteInput, setUploadIDToDeleteInput] = useState(''); // For the input box
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [placeholder, setPlaceholder] = useState("Generate notes on...");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [classNames, setClassNames] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selectedClassName, setSelectedClassName] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [students, setStudents] = useState([]); // This should be fetched from API (teacher's class)
  const [classes, setClasses] = useState([]); // Classes assigned to the teacher
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudents, setSelectedStudents] = useState(new Set());
  const openChat = (email) => {
    navigate(`/chat/${email}`);
  };
  

 
  useEffect(() => {
    const fetchClasses = async () => {
      try {
        const token = localStorage.getItem("token");
        const decoded = JSON.parse(atob(token.split(".")[1]));
        setClasses(decoded.classNames || []);
      } catch (error) {
        console.error("Error fetching classes:", error);
      }
    };
    fetchClasses();
  }, []);

  // Fetch students when a class is selected
  const fetchStudents = async (className) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(`http://localhost:3000/attendance/students/${className}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudents(response.data.students || []);
    } catch (error) {
      console.error("Error fetching students:", error);
      alert("Failed to fetch students for the selected class.");
    } finally {
      setLoading(false);
    }
  };

  // Handle student selection
  const toggleSelectStudent = (studentID) => {
    setSelectedStudents((prev) => {
      const updated = new Set(prev);
      if (updated.has(studentID)) {
        updated.delete(studentID);
      } else {
        updated.add(studentID);
      }
      return updated;
    });
  };

  // Handle attendance submission
  const handleSubmitAttendance = async (status) => {
    if (!selectedClass || !selectedSubject) {
      alert("Please select a class and subject.");
      return;
    }
  
    // Show confirmation popup
    showConfirmationPopup(
      `Are you sure you want to mark attendance for ${selectedClass} and ${selectedSubject}?`,
      async () => {
        const selectedArray = Array.from(selectedStudents);
        const remainingStudents = students
          .filter((student) => !selectedStudents.has(student.studentID))
          .map((student) => ({
            studentID: student.studentID,
            status: status === "Present" ? "Absent" : "Present",
          }));
  
        const attendanceArray = [
          ...selectedArray.map((studentID) => ({ studentID, status })),
          ...remainingStudents,
        ];
  
        try {
          const token = localStorage.getItem("token");
          await axios.post(
            "http://localhost:3000/attendance/mark",
            {
              className: selectedClass,
              subject: selectedSubject,
              date: new Date().toISOString(),
              attendance: attendanceArray,
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );
  
          showPopup("Attendance marked successfully.");
        } catch (error) {
          console.error("Error marking attendance:", error);
          showPopup("Failed to mark attendance.", true);
        }
      }
    );
  };
  
  // Utility to show a confirmation popup
  const showConfirmationPopup = (message, onConfirm) => {
    const popup = document.createElement("div");
    popup.classList.add(
      "fixed",
      "top-1/2",
      "left-1/2",
      "transform",
      "-translate-x-1/2",
      "-translate-y-1/2",
      "bg-white",
      "border",
      "border-gray-200",
      "rounded-xl",
      "shadow-lg",
      "p-6",
      "text-center"
    );
  
    const messageElement = document.createElement("p");
    messageElement.textContent = message;
    messageElement.classList.add("text-sm", "text-gray-600", "mb-4");
    popup.appendChild(messageElement);
  
    const buttonContainer = document.createElement("div");
    buttonContainer.classList.add("flex", "justify-center", "gap-4");
  
    const confirmButton = document.createElement("button");
    confirmButton.textContent = "Yes";
    confirmButton.classList.add(
      "inline-flex",
      "justify-center",
      "items-center",
      "rounded-md",
      "border",
      "border-transparent",
      "bg-yellow-600",
      "py-2",
      "px-6",
      "text-sm",
      "font-medium",
      "text-white",
      "hover:bg-yellow-700",
      "focus:outline-none",
      "focus:ring-2",
      "focus:ring-offset-2",
      "focus:ring-yellow-500"
    );
  
    const cancelButton = document.createElement("button");
    cancelButton.textContent = "No";
    cancelButton.classList.add(
      "inline-flex",
      "justify-center",
      "items-center",
      "rounded-md",
      "border",
      "border-gray-300",
      "bg-white",
      "py-2",
      "px-6",
      "text-sm",
      "font-medium",
      "text-gray-700",
      "hover:bg-gray-100",
      "focus:outline-none",
      "focus:ring-2",
      "focus:ring-offset-2",
      "focus:ring-gray-400"
    );
  
    confirmButton.addEventListener("click", () => {
      onConfirm(); // Execute the confirmed action
      popup.remove(); // Close the popup
    });
  
    cancelButton.addEventListener("click", () => popup.remove());
  
    buttonContainer.appendChild(confirmButton);
    buttonContainer.appendChild(cancelButton);
    popup.appendChild(buttonContainer);
  
    document.body.appendChild(popup);
  };
  
  // Utility to show success/error popup
  const showPopup = (message, isError = false) => {
    const popup = document.createElement("div");
    popup.classList.add(
      "fixed",
      "top-1/2",
      "left-1/2",
      "transform",
      "-translate-x-1/2",
      "-translate-y-1/2",
      "bg-white",
      "border",
      "border-gray-200",
      "rounded-xl",
      "shadow-lg",
      "p-6",
      "text-center"
    );
  
    if (isError) {
      popup.classList.add("border-red-500");
    }
  
    const messageElement = document.createElement("p");
    messageElement.textContent = message;
    messageElement.classList.add("text-sm", "text-gray-600", "mb-4");
    popup.appendChild(messageElement);
  
    const closeButton = document.createElement("button");
    closeButton.textContent = "Close";
    closeButton.classList.add(
      "inline-flex",
      "justify-center",
      "items-center",
      "rounded-md",
      "border",
      "border-transparent",
      "bg-yellow-600",
      "py-2",
      "px-6",
      "text-sm",
      "font-medium",
      "text-white",
      "hover:bg-yellow-700",
      "focus:outline-none",
      "focus:ring-2",
      "focus:ring-offset-2",
      "focus:ring-yellow-500"
    );
  
    closeButton.addEventListener("click", () => popup.remove());
    popup.appendChild(closeButton);
  
    document.body.appendChild(popup);
  
    // Auto-remove popup after 5 seconds
    setTimeout(() => popup.remove(), 5000);
  };
  
  

  // Fetch teacher details
  useEffect(() => {
    const fetchTeacherDetails = async () => {
      try {
        const response = await fetch("http://localhost:3000/teacher/details", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`, // Replace with your token logic
          },
        });
        if (!response.ok) throw new Error("Failed to fetch teacher details");
  
        const data = await response.json();
        setClassNames(data.classNames || []);
        setSubjects(data.subjects || []);
        setSemester(data.semester || "");
        setSelectedClassName(data.classNames?.[0] || ""); // Default to the first class
        setSelectedSubject(data.subjects?.[0] || ""); // Default to the first subject
      } catch (err) {
        console.error("Error fetching teacher details:", err);
        setError("Unable to fetch teacher details.");
      }
    };
  
    fetchTeacherDetails();
  }, []);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
  
    // Check if all required fields are filled
    if (!file || !selectedClassName || !selectedSubject || !semester) {
      const message =
        "Please select a file, class name, subject, and semester.\nAll fields are required!";
      showPopup(message); // Use a reusable function for showing popups
      return;
    }
  
    // Show confirmation popup
    showConfirmationPopup(
      "Are you sure you want to upload results?",
      async () => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("className", selectedClassName);
        formData.append("subject", selectedSubject);
        formData.append("semester", semester);
  
        try {
          const response = await axios.post(
            "http://localhost:3000/teacher/upload-results",
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
                Authorization: `Bearer ${localStorage.getItem("token")}`, // Use stored token
              },
            }
          );
  
          // Handle success response
          showPopup(
            "Results uploaded successfully!\nPage will refresh in 5 seconds.",
          );

           // Refresh the page after 5 seconds
    setTimeout(() => {
      window.location.reload();
    }, 5000); // Adjust the delay if needed
  
          // Update the state with uploaded results
          if (response.data.results && Array.isArray(response.data.results)) {
            setUploadedResults((prev) => [...prev, ...response.data.results]);
            prepareChartData([...uploadedResults, ...response.data.results]); // Prepare chart data
          }
  
  
          // Clear file input
          setFile(null);
        } catch (err) {
          console.error("Error:", err.response?.data || err.message);
          showPopup(
            "Failed to upload results!\nDelete results first before uploading again."
          );
        }
      }
    );
  };

  

// Chatbot
  useEffect(() => {
    const placeholders = [
    "Provide an explanation for...",
    "Summarize the lesson about...",
    "Create a quiz on...",
    "Give a teaching tip for...",
    "Explain the concept of...",
    "Create study material for...",
    "Generate a teaching outline for..."
  ];
    const interval = setInterval(() => {
      setPlaceholder((prev) => {
        const currentIndex = placeholders.indexOf(prev);
        const nextIndex = (currentIndex + 1) % placeholders.length;
        return placeholders[nextIndex];
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = async () => {
    if (!message) return;

    const userMessage = { sender: "user", text: message };
    setChat([...chat, userMessage]);
    setMessage("");
    setLoading(true);

    try {
      const response = await axios.post("http://localhost:3000/api/chat", { message });
      const botMessage = { sender: "bot", text: response.data.message };
      setChat((prevChat) => [...prevChat, botMessage]);
    } catch (error) {
      console.error("Error during chat:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 5000); // Revert after 2 seconds
  };

// Delete by Upload ID
const handleDeleteByUploadId = async () => {
  if (!uploadIDToDeleteInput) {
    setError("Please enter an Upload ID.");
    setTimeout(() => setError(""), 3000);
    return;
  }

  // Use the confirmation popup
  showConfirmationPopup(
    `Are you sure you want to delete results for Upload ID: ${uploadIDToDeleteInput}?`,
    async () => {
      try {
        await axios.delete(
          `http://localhost:3000/delete-results/batch/${uploadIDToDeleteInput}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setUploadedResults((prevResults) =>
          prevResults.filter((result) => result.batchUploadId !== uploadIDToDeleteInput)
        );
        prepareChartData(
          uploadedResults.filter((result) => result.batchUploadId !== uploadIDToDeleteInput)
        );
        setUploadIDToDeleteInput("");

        showPopup("Uploaded results deleted successfully!\nPage will refresh in 5 seconds.");
         // Refresh the page after 5 seconds
    setTimeout(() => {
      window.location.reload();
    }, 5000); // Adjust the delay if needed

      } catch (err) {
        console.error("Error deleting uploads:", err);
        showPopup(
          "Failed to delete uploads! Please check Upload ID and try again.",
          true
        );
      }
    }
  );
};


// Fetch uploaded results
  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await axios.get("http://localhost:3000/teacher/view-results", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUploadedResults(response.data.results);
        prepareChartData(response.data.results);
      } catch (err) {
        console.error("Error fetching results:", err.response?.data || err.message);
      }
    };

    // Fetch notifications
      const fetchNotifications = async () => {
        try {
          const token = localStorage.getItem("token"); // Ensure the token is stored securely
          const response = await axios.get("http://localhost:3000/teacher/notifications", {
            headers: { Authorization: `Bearer ${token}` },
          });
          setNotifications(response.data.notifications);
        } catch (error) {
          console.error("Error fetching notifications:", error.message);
        }
      };

    fetchResults();
    fetchNotifications();
  }, [token]);

  // Prepare chart data
  const prepareChartData = (results) => {
    const classes = [...new Set(results.map((result) => result.className))];
  
    // Compute highest, average, and lowest marks per class
    const dataPerClass = classes.map((className) => {
      const classResults = results.filter((result) => result.className === className);
      const marks = classResults.map((r) => parseInt(r.marks, 10));
  
      return {
        highest: Math.max(...marks),
        average: marks.reduce((sum, mark) => sum + mark, 0) / marks.length,
        lowest: Math.min(...marks),
      };
    });
  
    // Separate data for the chart
    const highestMarks = dataPerClass.map((data) => data.highest);
    const averageMarks = dataPerClass.map((data) => data.average);
    const lowestMarks = dataPerClass.map((data) => data.lowest);
  
    // Set chart data
    setChartData({
      labels: classes,
      datasets: [
        {
          label: "Highest Marks",
          data: highestMarks,
          backgroundColor: "rgba(75, 192, 192, 0.6)",
          borderColor: "rgba(75, 192, 192, 1)",
          borderWidth: 1,
        },
        {
          label: "Average Marks",
          data: averageMarks,
          backgroundColor: "rgba(54, 162, 235, 0.6)",
          borderColor: "rgba(54, 162, 235, 1)",
          borderWidth: 1,
        },
        {
          label: "Lowest Marks",
          data: lowestMarks,
          backgroundColor: "rgba(255, 99, 132, 0.6)",
          borderColor: "rgba(255, 99, 132, 1)",
          borderWidth: 1,
        },
      ],
    });
  };
  
  
// Fetch teacher profile
  useEffect(() => {
    const fetchProfile = async () => {
        setIsLoading(true);
        setError(null);
        try {
            if (token) {
                const response = await axios.get('http://localhost:3000/teacher/details', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setTeacherInfo(response.data);
            } else {
                setTeacherInfo(null);
            }
        } catch (err) {
            console.error('Error fetching profile:', err);
            setError(err.response?.data?.error || 'Failed to fetch profile.');
        } finally {
            setIsLoading(false);
        }
    };

    fetchProfile();
}, [token]);

const toggleProfileDropdown = () => {
    setShowProfileDropdown(!showProfileDropdown);
};

if (isLoading) {
    return <div className="bg-gray-100 min-h-screen flex items-center justify-center">
    <div className="flex space-x-2">
      {["E", "d", "u", "l", "u", "m"].map((letter, index) => (
        <span
          key={index}
          className="text-6xl font-bold text-yellow-600 animate-bounce"
          style={{
            animationDelay: `${index * 0.2}s`,
            animationDuration: "1.5s",
          }}
        >
          {letter}
        </span>
      ))}
    </div>
  </div>
}

if (error) {
    return <div className="text-center text-red-500 py-4">{error}</div>;
}

if (!teacherInfo) {
    return <div className="text-center py-4">Please Log in</div>;
}

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/teacher-login");
  };

  const filteredResults = uploadedResults.filter(
    (result) =>
      result.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.className.toLowerCase().includes(searchTerm.toLowerCase()) ||
      result.studentID.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const displayedResults = showAllResults ? filteredResults : filteredResults.slice(0, 5);



  return (
    <div className="min-h-screen bg-gray-50 p-8 lg:p-12">
   {/* Header Section */}
      <div className="bg-white shadow-md px-6 py-4 flex justify-between items-center">
        <h1 className="text-4xl font-bold text-yellow-600">Edulum</h1>
        <div className="relative flex items-center space-x-4">
          <FaComments
            size={24}
            className="text-yellow-600 cursor-pointer"
            onClick={() => openChat("parent@example.com")} 
          />
          <FaUserCircle
            size={40}
            className="text-yellow-600 cursor-pointer"
            onClick={toggleProfileDropdown}
          />
          {showProfileDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-md">
              <div className="p-4">
                <p className="font-semibold text-gray-700">{teacherInfo.name}</p>
                <p className="text-gray-500 text-sm">{teacherInfo.email}</p>
                <p className="text-gray-500 text-sm">{teacherInfo.subjects?.join(" || ")}</p>
              </div>
              <div className="border-t">
                <button
                  className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
    {/* Main Content */}
    <div className="bg-white shadow-md rounded-lg p-6 lg:p-8 mt-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Welcome Back, {teacherInfo.name}!</h2>
      <p className="text-gray-600">
        Use the options below to manage your classes and upload results.
      </p>
    </div>

 
    {/* Notifications Section */}
{/* Notice Board */}
<div className="bg-white rounded-xl shadow-md p-6 mt-10">
  <h2 className="text-2xl font-semibold text-yellow-600 mb-4">
    Notice Board 
  </h2>
  {/* Scrollable container */}
  <ul className="space-y-3 overflow-y-auto max-h-96">
    {notifications.length > 0 ? (
      notifications.map((notification) => (
        <li
          key={notification.id}
          className={`grid grid-cols-4 gap-4 p-4 rounded-lg shadow-inner hover:bg-gray-100 transition duration-300 cursor-pointer ${
            notification.read ? "bg-gray-100" : "bg-white"
          }`}
        >
          <div className="col-span-3">
            <ReactMarkdown>{notification.title}</ReactMarkdown>
          </div>
          <div className="col-span-1 text-right">
            <span className="text-gray-500 text-sm">
              {new Date(notification.timestamp).toLocaleString()}
            </span>
          </div>
        </li>
      ))
    ) : (
      <p className="text-gray-500">No new notifications.</p>
    )}
  </ul>
</div>



      {/* Upload Results */}
      <div className="bg-white rounded-xl shadow-md p-6 mt-10">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Upload Results</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Class Name</label>
          <select
            value={selectedClassName}
            onChange={(e) => setSelectedClassName(e.target.value)}
            className="mt-2 p-3 w-full border rounded-lg bg-gray-100 focus:outline-none"
          >
            {classNames.length > 0 ? (
              classNames.map((className, index) => (
                <option key={index} value={className}>
                  {className}
                </option>
              ))
            ) : (
              <option value="">No classes available</option>
            )}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Subject</label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="mt-2 p-3 w-full border rounded-lg bg-gray-100 focus:outline-none"
          >
            {subjects.length > 0 ? (
              subjects.map((subject, index) => (
                <option key={index} value={subject}>
                  {subject}
                </option>
              ))
            ) : (
              <option value="">No subjects available</option>
            )}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Semester</label>
          <input
            type="text"
            value={semester}
            readOnly
            className="mt-2 p-3 w-full border rounded-lg bg-gray-100 focus:outline-none"
          />
        </div>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            setFile(e.dataTransfer.files[0]);
          }}
          className="border-2 border-dashed rounded-lg p-6 text-center hover:border-gray-500 hover:bg-gray-100"
        >
          {file ? (
            <p className="text-gray-600">
              Selected File: <strong>{file.name}</strong>
            </p>
          ) : (
            <p className="text-gray-500">
              Drag & drop your file here, or{" "}
              <label className="text-yellow-500 font-semibold cursor-pointer">
                click to browse
                <input
                  type="file"
                  accept=".xlsx, .xls"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="hidden"
                />
              </label>
            </p>
          )}
        </div>
        <button
          type="submit"
          className="w-full bg-yellow-500 text-white py-3 rounded-lg hover:bg-yellow-600 transition duration-300"
        >
          Upload
        </button>
      </form>
      {message && <p className="text-yellow-600 mt-4">{message}</p>}
      {error && <p className="text-red-600 mt-4">{error}</p>}
    </div>
 

    {/* Uploaded Results Table */}
    <div className="bg-white rounded-xl shadow-md p-6 mt-10">
  <h2 className="text-2xl font-semibold text-gray-800 mb-4">Uploaded Results</h2>
  <input
    type="text"
    placeholder="Search by name, student ID, or class"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
    className="w-full mb-4 p-3 border rounded-lg focus:outline-none focus:ring focus:ring-yellow-400"
  />
  <div className="overflow-x-auto">
    <table className="min-w-full border-collapse border border-gray-300">
      <thead className="bg-gray-100">
        <tr>
          <th className="px-4 py-2 border border-gray-300 text-left">Student ID</th>
          <th className="px-4 py-2 border border-gray-300 text-left">Name</th>
          <th className="px-4 py-2 border border-gray-300 text-left">Marks</th>
          <th className="px-4 py-2 border border-gray-300 text-left">Comments</th>
          <th className="px-4 py-2 border border-gray-300 text-left">Class</th>
          <th className="px-4 py-2 border border-gray-300 text-left">Semester</th>
        </tr>
      </thead>
      <tbody>
        {displayedResults.map((result, index) => (
          <tr key={index} className="hover:bg-gray-50">
            <td className="px-4 py-2 border border-gray-300">{result.studentID}</td>
            <td className="px-4 py-2 border border-gray-300">{result.name}</td>
            <td className="px-4 py-2 border border-gray-300">{result.marks}</td>
            <td className="px-4 py-2 border border-gray-300">{result.comments}</td>
            <td className="px-4 py-2 border border-gray-300">{result.className}</td>
            <td className="px-4 py-2 border border-gray-300">{result.semester}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
{/* buttons */}
  <div className="mt-5 flex justify-between items-center">
    <button
      onClick={() => setShowAllResults(!showAllResults)} 
      className="ml-auto bg-yellow-500 text-white  py-2 px-4 rounded-lg hover:bg-yellow-600 transition duration-300 flex items-center"
    >{/* edit later */}
      {showAllResults ? (
        <FaEyeSlash className="mr-2" />
      ) : (
        <FaEye className="mr-2" />
      )}
      <span className="hidden sm:inline">{showAllResults ? "Show Less" : "View All"}</span>
    </button>
  </div>
</div>

{/* Delete Section */}
<div className="mt-8 flex flex-col sm:flex-row justify-between items-center">
                <div className="mb-4 sm:mb-0 sm:mr-4 w-full sm:w-1/2">
                    <input
                        type="text"
                        placeholder="Enter Upload ID to Delete"
                        value={uploadIDToDeleteInput} // Use the input state here
                        onChange={(e) => setUploadIDToDeleteInput(e.target.value)} // Update the input state
                        className="p-2 border rounded-lg focus:outline-none focus:ring focus:ring-yellow-400 w-full"
                    />
                </div>
                <button
                    onClick={uploadIDToDeleteInput ? handleDeleteByUploadId : undefined} // Use the input state here
                    disabled={!uploadIDToDeleteInput} // Use the input state here
                    className="bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition duration-300 flex items-center disabled:opacity-50"
                >
                    <FaTrash className="mr-2" />
                    Delete Uploads
                </button>
            </div>

            <div className="p-6">
            

    {/* Attendance Section */}
    <div className="bg-white rounded-x1 shadow-md p-6 mt-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Mark Attendance</h1>
      
      {/* Selection Controls */}
      <div className="bg-white rounded-xl shadow-md p-6 mt-10">
        {/* Class Selection */}
        <div>
          <label htmlFor="classSelect" className="block text-lg font-semibold text-gray-800">
            Class
          </label>
          <div className="relative">
            <select
              id="classSelect"
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                fetchStudents(e.target.value);
                setSelectedStudents(new Set()); // Clear previous selections
              }}
              className="appearance-none w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white text-gray-700"
            >
              {selectedClass === "" && (
                <option value="" disabled hidden>
                  Select Class
                </option>
              )}
              {classes.map((className, index) => (
                <option key={index} value={className}>
                  {className}
                </option>
              ))}
            </select>
            <svg
              className="absolute top-1/2 right-3 transform -translate-y-1/2 pointer-events-none"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M7 10l5 5 5-5H7z" />
            </svg>
          </div>
        </div>

        {/* Subject Selection */}
        <div>
          <label htmlFor="subjectSelect" className="block text-lg font-semibold text-gray-800 mb-2">
            Subject
          </label>
          <div className="relative">
            <select
              id="subjectSelect"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="appearance-none w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-400 bg-white text-gray-700"
            >
              {selectedSubject === "" && (
                <option value="" disabled hidden>
                  Select Subject
                </option>
              )}
              {subjects.map((subject, index) => (
                <option key={index} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
            <svg
              className="absolute top-1/2 right-3 transform -translate-y-1/2 pointer-events-none"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M7 10l5 5 5-5H7z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Students Table */}
      {loading ? (
        <div className="flex items-center justify-center mt-6">
          <div className="flex space-x-2">
            <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full animate-bounce delay-0"></div>
            <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full animate-bounce delay-200"></div>
            <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full animate-bounce delay-400"></div>
          </div>
        </div>
      ) : students.length > 0 ? (
        <div className="mt-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Students</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-center">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        const isChecked = e.target.checked;
                        setSelectedStudents(
                          isChecked ? new Set(students.map((s) => s.studentID)) : new Set()
                        );
                      }}
                      className="h-5 w-5"
                      title="Select All"
                    />
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr
                    key={student.studentID}
                    className={`cursor-pointer hover:bg-gray-50 ${
                      selectedStudents.has(student.studentID) ? "bg-gray-100" : ""
                    }`}
                    onClick={() => toggleSelectStudent(student.studentID)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <input
                        type="checkbox"
                        checked={selectedStudents.has(student.studentID)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => toggleSelectStudent(student.studentID)}
                        className="h-5 w-5"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.studentID}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {student.name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="text-gray-700 mt-6 text-center">
          No students found for the selected class.
        </p>
      )}
  

      


    {/* Action Buttons */}
  <div className="mt-6 flex justify-center space-x-6">
    <button
      onClick={() => handleSubmitAttendance("Present")}
      className="flex items-center space-x-2 bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-lg shadow-md transition duration-300"
    >
      <FaCheckCircle className="w-5 h-5" />
      <span className="font-medium">Mark Selected Present</span>
    </button>
    <button
      onClick={() => handleSubmitAttendance("Absent")}
      className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg shadow-md transition duration-300"
    >
      <FaTimesCircle className="w-5 h-5" />
      <span className="font-medium">Mark Selected Absent</span>
    </button>
  </div>
  </div>
  </div>

    {/* Chart Section */}
    <div className="mt-8 flex flex-col sm:flex-row justify-between items-center"></div>
    <div className="bg-white rounded-xl shadow-md p-6"> 
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">Results Analysis</h2>
                {chartData && chartData.labels && chartData.labels.length > 0 ? (
                    <Bar
                        data={chartData}
                        options={{
                            responsive: true,
                            plugins: {
                                legend: { position: "top" },
                                tooltip: { enabled: true },
                            },
                        }}
                    />
                ) : (
                    <p className="text-gray-500">No data available to display the chart.</p>
                )}
            </div>

      {/* Chat Section - Directly below the chart, with margin */}
      <div className="mt-8 flex flex-col sm:flex-row justify-between items-center">
      <div className="w-screen h-100 flex flex-col bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Edulum Intelligence</h2>
        {/* Chat Messages */}
        <div className="flex-grow overflow-y-auto space-y-4">
          {chat.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`relative max-w-md px-4 py-2 rounded-lg text-white ${
                  msg.sender === "user" ? "bg-blue-500" : "bg-gray-500"
                }`}
              >
                <span className="font-semibold">{msg.sender === "user" ? "You" : "Edulum Intelligence"}:</span>
                <p><ReactMarkdown>{msg.text}</ReactMarkdown></p>
                {msg.sender === "bot" && (
                  <div className="mt-2 flex items-center space-x-2">
                    <button
                      onClick={() => handleCopy(msg.text, index)}
                  className="text-gray-300 hover:text-white transition flex items-center space-x-1"
                    >
                      <FaCopy />
                      <span className="text-sm">
                      {copiedIndex === index ? "Copied!" : "Copy"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-500 text-white max-w-xs px-4 py-2 rounded-lg flex items-center space-x-1">
                <span className="animate-pulse flex space-x-1">
                  <span className="w-2 h-2 bg-white rounded-full"></span>
                  <span className="w-2 h-2 bg-white rounded-full"></span>
                  <span className="w-2 h-2 bg-white rounded-full"></span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Input Section */}
        <div className="flex items-center space-x-3 mt-4">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={placeholder}
            className="w-full px-4 py-4 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
          />
          <button
            onClick={sendMessage}
            className="px-4 py-4 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  </div>
    );
};

export default TeacherDashboard;

