import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell,
  LineChart, Line, CartesianGrid, ResponsiveContainer
} from "recharts";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { 
  FaFilePdf, FaUniversity, FaUserGraduate, 
  FaCalendarAlt, FaChartBar, FaChartPie, FaDownload, FaChartLine 
} from 'react-icons/fa';

const Performance = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [semester, setSemester] = useState("Semester 1");
  const [error, setError] = useState("");
  const performanceRef = useRef(null);

  // Add new state for student info
  const [studentInfo, setStudentInfo] = useState({
    name: '',
    id: '',
    program: '',
    level: ''
  });

  const [activeChart, setActiveChart] = useState('bar');
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Fetch results using your API endpoint
  const fetchResults = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `http://localhost:3000/parent/all-results?semester=${encodeURIComponent(semester)}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data && Array.isArray(response.data.results)) {
        setResults(response.data.results);
      } else {
        setError("Invalid data format received");
      }
    } catch (err) {
      console.error("Error fetching results:", err);
      setError(err.response?.data?.error || "Failed to fetch results");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, [semester]);

  // Grade calculation function (from your backend)
  const getGrade = (marks) => {
    if (marks >= 90) return 'A+';
    if (marks >= 85) return 'A';
    if (marks >= 80) return 'A-';
    if (marks >= 75) return 'B+';
    if (marks >= 70) return 'B';
    if (marks >= 65) return 'B-';
    if (marks >= 60) return 'C+';
    if (marks >= 55) return 'C';
    if (marks >= 50) return 'C-';
    return 'F';
  };

  // Replace existing handlePrintPDF function
  const handlePrintPDF = async () => {
    if (performanceRef.current) {
      try {
        setLoading(true);
        const canvas = await html2canvas(performanceRef.current, {
          scale: 2,
          logging: false,
          useCORS: true,
          allowTaint: true
        });
        
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${studentInfo.name || 'Student'}_Report_${semester}.pdf`);
        
        setError('');
      } catch (error) {
        console.error('PDF generation error:', error);
        setError('Failed to generate PDF. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  // Calculate overall performance metrics
  const calculateMetrics = () => {
    if (!results.length) return { average: 0, totalMarks: 0, maxPossible: 0 };
    
    const totalMarks = results.reduce((sum, result) => sum + result.marks, 0);
    const average = totalMarks / results.length;
    const maxPossible = results.length * 100;

    return {
      average: average.toFixed(2),
      totalMarks,
      maxPossible
    };
  };

  const metrics = calculateMetrics();

  const renderBarChart = (data) => (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="subject" />
        <YAxis domain={[0, 100]} />
        <Tooltip />
        <Legend />
        <Bar dataKey="marks" fill="#0088FE" name="Marks" />
      </BarChart>
    </ResponsiveContainer>
  );

  const renderPieChart = (data) => (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({name, percent}) => `${name} (${(percent * 100).toFixed(0)}%)`}
          outerRadius={100}
          fill="#8884d8"
          dataKey="marks"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );

  const renderLineChart = (data) => (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="subject" />
        <YAxis domain={[0, 100]} />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="marks" stroke="#8884d8" name="Performance" />
      </LineChart>
    </ResponsiveContainer>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-8" ref={performanceRef}>
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-xl p-8">
        {/* Institution Header */}
        <div className="text-center border-b-2 border-gray-200 pb-6 mb-8">
          <div className="flex justify-center mb-4">
            <FaUniversity className="text-6xl text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">EDUAPP COLLEGE</h1>
          <p className="text-lg text-gray-600">Official Academic Transcript</p>
        </div>

        {/* Student Information Card */}
        <div className="bg-gray-50 rounded-lg p-6 mb-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center space-x-3">
            <FaUserGraduate className="text-blue-600 text-xl" />
            <div>
              <p className="text-sm text-gray-500">Student Name</p>
              <p className="font-semibold text-gray-900">{studentInfo.name || 'Loading...'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <FaCalendarAlt className="text-blue-600 text-xl" />
            <div>
              <p className="text-sm text-gray-500">Academic Period</p>
              <p className="font-semibold text-gray-900">{semester}</p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-500">Program</p>
            <p className="font-semibold text-gray-900">{studentInfo.program || 'N/A'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Student ID</p>
            <p className="font-semibold text-gray-900">{studentInfo.id || 'N/A'}</p>
          </div>
        </div>

        {/* Academic Summary Card */}
        <div className="bg-blue-50 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Academic Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-sm text-gray-600">Overall Average</p>
              <p className="text-2xl font-bold text-blue-600">{metrics.average}%</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Total Marks</p>
              <p className="text-2xl font-bold text-blue-600">
                {metrics.totalMarks}/{metrics.maxPossible}
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Overall Grade</p>
              <p className="text-2xl font-bold text-blue-600">{getGrade(metrics.average)}</p>
            </div>
          </div>
        </div>

        {/* Enhanced Results Table */}
        {!loading && results.length > 0 && (
          <div className="mb-8 overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Course Code
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subject
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Marks
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comments
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {results.map((result, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {result.courseCode || `COURSE${index + 1}`}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {result.subject}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {result.marks}/100
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {getGrade(result.marks)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {result.comments || 'No comments'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add after the results table section */}
        {!loading && results.length > 0 && (
          <div className="mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Performance Analytics</h2>
              <button
                onClick={handlePrintPDF}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <FaDownload className="mr-2" />
                Export Report PDF
              </button>
            </div>
            
            {/* Chart Navigation */}
            <div className="flex space-x-4 mb-6">
              {['bar', 'pie', 'line'].map((chartType) => (
                <button
                  key={chartType}
                  onClick={() => setActiveChart(chartType)}
                  className={`px-4 py-2 rounded-lg transition-all ${
                    activeChart === chartType
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {chartType.charAt(0).toUpperCase() + chartType.slice(1)} Chart
                </button>
              ))}
            </div>

            {/* Chart Display */}
            <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200">
              {activeChart === 'bar' && renderBarChart(results)}
              {activeChart === 'pie' && renderPieChart(results)}
              {activeChart === 'line' && renderLineChart(results)}
            </div>

            {/* Performance Insights */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-green-800 mb-2">Strengths</h3>
                <ul className="space-y-2">
                  {results
                    .filter(r => r.marks >= 80)
                    .map((result, index) => (
                      <li key={index} className="text-green-600">
                        ✓ Excellent performance in {result.subject} ({result.marks}%)
                      </li>
                    ))}
                </ul>
              </div>
              <div className="bg-yellow-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">Areas for Improvement</h3>
                <ul className="space-y-2">
                  {results
                    .filter(r => r.marks < 65)
                    .map((result, index) => (
                      <li key={index} className="text-yellow-600">
                        ⚠ Need attention in {result.subject} ({result.marks}%)
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Official Footer */}
        <div className="mt-12 pt-6 border-t-2 border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-sm text-gray-500">Program Coordinator</p>
              <div className="mt-8 border-b border-gray-400 w-40 mx-auto"></div>
            </div>
            <div>
              <p className="text-sm text-gray-500">Dean of Studies</p>
              <div className="mt-8 border-b border-gray-400 w-40 mx-auto"></div>
            </div>
            <div>
              <p className="text-sm text-gray-500">Registrar</p>
              <div className="mt-8 border-b border-gray-400 w-40 mx-auto"></div>
            </div>
          </div>
          <div className="text-center mt-8 text-sm text-gray-500">
            <p>This is an official document of EduApp College</p>
            <p>Generated on {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {/* Existing error and loading states */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        )}

        {!loading && results.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            No results available for this semester.
          </div>
        )}
      </div>
    </div>
  );
};

export default Performance;