// src/pages/Upload.jsx
import { useState, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Upload as UploadIcon,
  File,
  CheckCircle,
  AlertTriangle,
  X,
  Download,
  FileSpreadsheet,
  Users,
  GraduationCap,
  DollarSign,
  Clock,
  Info,
  RefreshCw,
} from "lucide-react";
import { uploadAPI } from "../services/api";
import { useAuthStore } from "../stores/authStore";
// import { Card, Button, Badge, LoadingSpinner, Modal } from "../components";
import Card from "../components/Card";
import Button from "../components/Button";
import Badge from "../components/Badge";
import Modal from "../components/Modal";
import LoadingSpinner from "../components/LoadingSpinner";
import toast from "react-hot-toast";
import clsx from "clsx";

const Upload = () => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadType, setUploadType] = useState("attendance");
  const [uploadResult, setUploadResult] = useState(null);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  const { isAdmin, isMentor } = useAuthStore();
  const queryClient = useQueryClient();

  // Upload mutations
  const uploadMutations = {
    attendance: useMutation({
      mutationFn: uploadAPI.attendance,
      onSuccess: handleUploadSuccess,
      onError: handleUploadError,
    }),
    grades: useMutation({
      mutationFn: uploadAPI.grades,
      onSuccess: handleUploadSuccess,
      onError: handleUploadError,
    }),
    fees: useMutation({
      mutationFn: uploadAPI.fees,
      onSuccess: handleUploadSuccess,
      onError: handleUploadError,
    }),
    students: useMutation({
      mutationFn: uploadAPI.students,
      onSuccess: handleUploadSuccess,
      onError: handleUploadError,
    }),
  };

  function handleUploadSuccess(data) {
    setUploadResult(data.data);
    setSelectedFile(null);
    queryClient.invalidateQueries(["students"]);
    queryClient.invalidateQueries(["dashboard-overview"]);
    toast.success("File uploaded successfully!");
  }

  function handleUploadError(error) {
    const errorData = error.response?.data;
    setUploadResult(errorData);
    toast.error("Upload failed. Please check the errors below.");
  }

  // Drag and drop handlers
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  }, []);

  const handleFileSelect = (file) => {
    if (!file) return;

    console.log(
      "File selected:",
      file.name,
      "Size:",
      file.size,
      "Type:",
      file.type
    );

    // Validate file type
    const allowedTypes = [".csv", ".xlsx", ".xls"];
    const fileExtension = "." + file.name.split(".").pop().toLowerCase();

    if (!allowedTypes.includes(fileExtension)) {
      toast.error("Please select a CSV or Excel file (.csv, .xlsx, .xls)");
      return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }

    // Validate file is not empty
    if (file.size === 0) {
      toast.error("Please select a non-empty file");
      return;
    }

    setSelectedFile(file);
    setUploadResult(null);
    toast.success(`File "${file.name}" selected successfully`);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    // Reset the input value so the same file can be selected again if needed
    e.target.value = "";
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    console.log("Uploading file:", selectedFile.name, "Type:", uploadType);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      await uploadMutations[uploadType].mutateAsync(formData);
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setUploadResult(null);
  };

  const isUploading = Object.values(uploadMutations).some(
    (mutation) => mutation.isLoading
  );

  // Upload types configuration
  const uploadTypes = [
    {
      id: "attendance",
      name: "Attendance Records",
      icon: Clock,
      description: "Upload student attendance data by subject and month",
      color: "blue",
      permissions: ["admin", "mentor"],
    },
    {
      id: "grades",
      name: "Grade Records",
      icon: GraduationCap,
      description: "Upload student exam scores and academic performance",
      color: "green",
      permissions: ["admin", "mentor"],
    },
    {
      id: "fees",
      name: "Fee Records",
      icon: DollarSign,
      description: "Upload student fee payment status and amounts",
      color: "yellow",
      permissions: ["admin"],
    },
    {
      id: "students",
      name: "Student Data",
      icon: Users,
      description: "Upload student profile information and enrollment data",
      color: "purple",
      permissions: ["admin"],
    },
  ];

  const availableTypes = uploadTypes.filter((type) => {
    if (isAdmin()) return true;
    if (isMentor() && type.permissions.includes("mentor")) return true;
    return false;
  });

  const currentType = uploadTypes.find((t) => t.id === uploadType);

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Upload Student Data
        </h1>
        <p className="text-gray-600">
          Import CSV or Excel files to update student records and risk
          assessments
        </p>
      </div>

      {/* Upload Type Selection */}
      <Card>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Select Data Type
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {availableTypes.map((type) => (
            <motion.button
              key={type.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setUploadType(type.id)}
              className={clsx(
                "p-4 rounded-lg border-2 text-left transition-all",
                uploadType === type.id
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              )}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg bg-${type.color}-100`}>
                  <type.icon className={`w-6 h-6 text-${type.color}-600`} />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{type.name}</h3>
                  <p className="text-sm text-gray-600">{type.description}</p>
                </div>
                {uploadType === type.id && (
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </Card>

      {/* File Upload Area */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Upload {currentType?.name}
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowTemplateModal(true)}
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Template</span>
          </Button>
        </div>

        <div
          className={clsx(
            "relative border-2 border-dashed rounded-lg p-8 text-center transition-colors",
            dragActive
              ? "border-blue-500 bg-blue-50"
              : selectedFile
              ? "border-green-500 bg-green-50"
              : "border-gray-300 hover:border-gray-400"
          )}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {/* File input - only show when no file is selected */}
          {!selectedFile && (
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileInputChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={isUploading}
            />
          )}

          {selectedFile ? (
            <div className="space-y-4">
              <div className="flex items-center justify-center space-x-3">
                <div className="relative">
                  <File className="w-8 h-8 text-green-600" />
                  <CheckCircle className="w-4 h-4 text-green-600 absolute -top-1 -right-1 bg-white rounded-full" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900">
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB •
                    {selectedFile.type || "Unknown type"} • Ready for upload
                  </p>
                </div>
                <button
                  onClick={clearFile}
                  className="text-gray-400 hover:text-gray-600"
                  disabled={isUploading}
                  title="Remove file"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Upload Progress */}
              {isUploading && (
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full animate-pulse"
                    style={{ width: "100%" }}
                  ></div>
                </div>
              )}

              <div className="flex justify-center space-x-3">
                <Button
                  onClick={handleUpload}
                  loading={isUploading}
                  disabled={isUploading}
                  className="flex items-center space-x-2"
                  size="lg"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Uploading {currentType?.name}...</span>
                    </>
                  ) : (
                    <>
                      <UploadIcon className="w-4 h-4" />
                      <span>Upload {currentType?.name}</span>
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={clearFile}
                  disabled={isUploading}
                >
                  Cancel
                </Button>
              </div>

              {/* Add another file button */}
              <div className="pt-4 border-t">
                <label className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer transition-colors">
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileInputChange}
                    className="sr-only"
                    disabled={isUploading}
                  />
                  <File className="w-4 h-4 mr-2" />
                  Select Different File
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center">
                <currentType.icon className="w-12 h-12 text-gray-400" />
              </div>
              <div>
                <p className="text-lg font-medium text-gray-900">
                  Drop your {currentType?.name.toLowerCase()} file here, or
                  click to browse
                </p>
                <p className="text-gray-600">
                  Supports CSV and Excel files up to 10MB
                </p>
                <p className="text-sm text-blue-600 mt-2">
                  Selected: {currentType?.name}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Upload Instructions */}
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">File Format Requirements:</p>
              <ul className="list-disc list-inside space-y-1">
                {uploadType === "attendance" && (
                  <>
                    <li>
                      Columns: student_id, subject, attendance_percentage, month
                    </li>
                    <li>Attendance percentage should be between 0-100</li>
                    <li>Use month names like "September", "October"</li>
                  </>
                )}
                {uploadType === "grades" && (
                  <>
                    <li>
                      Columns: student_id, subject, score, attempts, semester
                    </li>
                    <li>Score should be between 0-100</li>
                    <li>Attempts should be a positive number</li>
                  </>
                )}
                {uploadType === "fees" && (
                  <>
                    <li>Columns: student_id, amount_due, status</li>
                    <li>Status should be: paid, pending, or overdue</li>
                    <li>Amount should be a positive number</li>
                  </>
                )}
                {uploadType === "students" && (
                  <>
                    <li>Columns: id, name, email, department, semester</li>
                    <li>Student ID should be unique</li>
                    <li>Email should be valid format</li>
                    <li>Semester should be between 1-8</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </div>
      </Card>

      {/* Upload Result */}
      {uploadResult && (
        <Card>
          <div className="flex items-center space-x-3 mb-4">
            {uploadResult.error ? (
              <AlertTriangle className="w-6 h-6 text-red-600" />
            ) : (
              <CheckCircle className="w-6 h-6 text-green-600" />
            )}
            <h2 className="text-lg font-semibold text-gray-900">
              Upload {uploadResult.error ? "Failed" : "Completed"}
            </h2>
          </div>

          {uploadResult.error ? (
            <div className="space-y-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <p className="text-red-800 font-medium">{uploadResult.error}</p>
                {uploadResult.details &&
                  Array.isArray(uploadResult.details) && (
                    <ul className="mt-2 list-disc list-inside text-sm text-red-700">
                      {uploadResult.details
                        .slice(0, 10)
                        .map((detail, index) => (
                          <li key={index}>{detail}</li>
                        ))}
                      {uploadResult.details.length > 10 && (
                        <li>
                          ... and {uploadResult.details.length - 10} more errors
                        </li>
                      )}
                    </ul>
                  )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="text-green-800 font-medium">
                  {uploadResult.message}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {uploadResult.successCount || 0}
                  </div>
                  <div className="text-sm text-gray-600">Records Processed</div>
                </div>

                {uploadResult.errorCount > 0 && (
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-2xl font-bold text-red-600">
                      {uploadResult.errorCount}
                    </div>
                    <div className="text-sm text-gray-600">Errors</div>
                  </div>
                )}

                {uploadResult.affectedStudents && (
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {uploadResult.affectedStudents}
                    </div>
                    <div className="text-sm text-gray-600">
                      Students Updated
                    </div>
                  </div>
                )}
              </div>

              {uploadResult.errors && uploadResult.errors.length > 0 && (
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h4 className="font-medium text-yellow-800 mb-2">
                    Warnings:
                  </h4>
                  <ul className="list-disc list-inside text-sm text-yellow-700">
                    {uploadResult.errors.slice(0, 5).map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                    {uploadResult.errors.length > 5 && (
                      <li>
                        ... and {uploadResult.errors.length - 5} more warnings
                      </li>
                    )}
                  </ul>
                </div>
              )}

              <div className="flex justify-center">
                <Button
                  onClick={() => window.location.reload()}
                  className="flex items-center space-x-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Upload Another File</span>
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Template Modal */}
      <TemplateModal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        uploadType={uploadType}
      />
    </div>
  );
};

// Template Modal Component
const TemplateModal = ({ isOpen, onClose, uploadType }) => {
  const templates = {
    attendance: {
      filename: "attendance_template.csv",
      headers: ["student_id", "subject", "attendance_percentage", "month"],
      sampleData: [
        "CS2024001,Mathematics,85,September",
        "CS2024001,Physics,92,September",
        "IT2024001,Programming,78,September",
      ],
    },
    grades: {
      filename: "grades_template.csv",
      headers: ["student_id", "subject", "score", "attempts", "semester"],
      sampleData: [
        "CS2024001,Mathematics,85,1,Fall2024",
        "CS2024001,Physics,92,1,Fall2024",
        "IT2024001,Programming,78,2,Fall2024",
      ],
    },
    fees: {
      filename: "fees_template.csv",
      headers: ["student_id", "amount_due", "status"],
      sampleData: [
        "CS2024001,45000,paid",
        "CS2024002,45000,pending",
        "IT2024001,46000,overdue",
      ],
    },
    students: {
      filename: "students_template.csv",
      headers: ["id", "name", "email", "department", "semester"],
      sampleData: [
        "CS2024001,John Doe,john@student.rajtech.edu.in,Computer Science,6",
        "IT2024001,Jane Smith,jane@student.rajtech.edu.in,Information Technology,4",
      ],
    },
  };

  const template = templates[uploadType];

  const downloadTemplate = () => {
    const csvContent = [
      template.headers.join(","),
      ...template.sampleData,
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = template.filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${
        uploadType.charAt(0).toUpperCase() + uploadType.slice(1)
      } Template`}
      size="lg"
    >
      <div className="space-y-4">
        <p className="text-gray-600">
          Download this template file to ensure your data is in the correct
          format.
        </p>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Required Columns:</h4>
          <div className="flex flex-wrap gap-2">
            {template.headers.map((header) => (
              <Badge key={header} variant="outline">
                {header}
              </Badge>
            ))}
          </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Sample Data:</h4>
          <pre className="text-sm text-gray-700 whitespace-pre-wrap">
            {template.headers.join(",")}
            {"\n"}
            {template.sampleData.join("\n")}
          </pre>
        </div>

        <div className="flex justify-end space-x-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={downloadTemplate}
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Template</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default Upload;
