// src/pages/Students.jsx
import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  Plus,
  Download,
  Upload,
  UserPlus,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Users,
  GraduationCap,
} from "lucide-react";
import { studentsAPI, mentorsAPI } from "../services/api";
import { useAuthStore } from "../stores/authStore";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Badge from "../components/Badge";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import clsx from "clsx";

const Students = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState(null);

  const { isAdmin, user } = useAuthStore();
  const queryClient = useQueryClient();

  // Get filters from URL params
  const currentPage = parseInt(searchParams.get("page")) || 1;
  const searchQuery = searchParams.get("search") || "";
  const departmentFilter = searchParams.get("department") || "";
  const semesterFilter = searchParams.get("semester") || "";
  const riskFilter = searchParams.get("risk_level") || "";
  const statusFilter = searchParams.get("status") || "active";

  // Fetch students
  const {
    data: studentsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: [
      "students",
      currentPage,
      searchQuery,
      departmentFilter,
      semesterFilter,
      riskFilter,
      statusFilter,
    ],
    queryFn: () =>
      studentsAPI.getAll({
        page: currentPage,
        limit: 20,
        search: searchQuery,
        department: departmentFilter,
        semester: semesterFilter,
        risk_level: riskFilter,
        status: statusFilter,
      }),
    keepPreviousData: true,
  });

  // Fetch mentors for assignment
  const { data: mentorsData } = useQuery({
    queryKey: ["mentors"],
    queryFn: () => mentorsAPI.getAll(),
    enabled: isAdmin(),
  });

  const students = studentsData?.data?.students || [];
  const pagination = studentsData?.data?.pagination || {};
  const departments = studentsData?.data?.filters?.departments || [];
  const mentors = mentorsData?.data?.mentors || [];

  // Create student mutation
  const createStudentMutation = useMutation({
    mutationFn: studentsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries(["students"]);
      setShowCreateModal(false);
      toast.success("Student created successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to create student");
    },
  });

  // Update student mutation
  const updateStudentMutation = useMutation({
    mutationFn: ({ id, data }) => studentsAPI.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["students"]);
      setStudentToEdit(null);
      toast.success("Student updated successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to update student");
    },
  });

  // Bulk assign mentor mutation
  const assignMentorMutation = useMutation({
    mutationFn: studentsAPI.bulkAssignMentor,
    onSuccess: () => {
      queryClient.invalidateQueries(["students"]);
      setShowAssignModal(false);
      setSelectedStudents([]);
      toast.success("Mentor assigned successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to assign mentor");
    },
  });

  // Update URL params
  const updateFilters = (newFilters) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    params.delete("page"); // Reset to first page when filtering
    setSearchParams(params);
  };

  // Handle pagination
  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    setSearchParams(params);
  };

  // Handle student selection
  const handleStudentSelect = (studentId) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map((s) => s.id));
    }
  };

  // Risk level styling
  const getRiskBadgeProps = (riskLevel) => {
    switch (riskLevel) {
      case "high":
        return { variant: "danger", className: "risk-high" };
      case "medium":
        return { variant: "warning", className: "risk-medium" };
      case "low":
        return { variant: "success", className: "risk-low" };
      default:
        return { variant: "default" };
    }
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Students
          </h3>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-600 mt-1">
            Manage and monitor student risk assessments
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          {selectedStudents.length > 0 && isAdmin() && (
            <Button
              variant="secondary"
              onClick={() => setShowAssignModal(true)}
              className="flex items-center space-x-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Assign Mentor ({selectedStudents.length})</span>
            </Button>
          )}
          {isAdmin() && (
            <>
              <Link to="/upload">
                <Button
                  variant="secondary"
                  className="flex items-center space-x-2"
                >
                  <Upload className="w-4 h-4" />
                  <span>Import</span>
                </Button>
              </Link>
              <Button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Student</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => updateFilters({ search: e.target.value })}
                className="pl-10"
              />
            </div>
          </div>

          <select
            value={departmentFilter}
            onChange={(e) => updateFilters({ department: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            value={semesterFilter}
            onChange={(e) => updateFilters({ semester: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            value={riskFilter}
            onChange={(e) => updateFilters({ risk_level: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Risk Levels</option>
            <option value="high">High Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="low">Low Risk</option>
          </select>
        </div>
      </Card>

      {/* Students Table */}
      <Card padding="none">
        {isLoading ? (
          <div className="p-8">
            <LoadingSpinner />
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Students Found
            </h3>
            <p className="text-gray-600">
              {searchQuery || departmentFilter || semesterFilter || riskFilter
                ? "Try adjusting your filters"
                : "Get started by adding some students"}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedStudents.length === students.length}
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Risk Level
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mentor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Assessment
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {students.map((student, index) => (
                    <motion.tr
                      key={student.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedStudents.includes(student.id)}
                          onChange={() => handleStudentSelect(student.id)}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">
                                {student.name.charAt(0)}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {student.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {student.id} • Semester {student.semester}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {student.department}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <Badge {...getRiskBadgeProps(student.risk_level)}>
                            {student.risk_level || "Unknown"}
                          </Badge>
                          {student.total_score && (
                            <span className="text-sm text-gray-500">
                              {student.total_score}/100
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {student.mentor_name || "Unassigned"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {student.last_assessment
                          ? new Date(
                              student.last_assessment
                            ).toLocaleDateString()
                          : "Never"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            to={`/students/${student.id}`}
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          {(isAdmin() || user?.id === student.mentor_id) && (
                            <button
                              onClick={() => setStudentToEdit(student)}
                              className="text-gray-600 hover:text-gray-700"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing{" "}
                  {(pagination.current_page - 1) * pagination.per_page + 1} to{" "}
                  {Math.min(
                    pagination.current_page * pagination.per_page,
                    pagination.total_students
                  )}{" "}
                  of {pagination.total_students} students
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handlePageChange(pagination.current_page - 1)
                    }
                    disabled={pagination.current_page === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-sm text-gray-700">
                    Page {pagination.current_page} of {pagination.total_pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      handlePageChange(pagination.current_page + 1)
                    }
                    disabled={
                      pagination.current_page === pagination.total_pages
                    }
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Create/Edit Student Modal */}
      <StudentFormModal
        isOpen={showCreateModal || !!studentToEdit}
        onClose={() => {
          setShowCreateModal(false);
          setStudentToEdit(null);
        }}
        student={studentToEdit}
        mentors={mentors}
        departments={departments}
        onSubmit={(data) => {
          if (studentToEdit) {
            updateStudentMutation.mutate({ id: studentToEdit.id, data });
          } else {
            createStudentMutation.mutate(data);
          }
        }}
        loading={
          createStudentMutation.isLoading || updateStudentMutation.isLoading
        }
      />

      {/* Assign Mentor Modal */}
      <AssignMentorModal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        selectedStudents={selectedStudents}
        mentors={mentors}
        onSubmit={(mentorId) => {
          assignMentorMutation.mutate({
            student_ids: selectedStudents,
            mentor_id: mentorId,
          });
        }}
        loading={assignMentorMutation.isLoading}
      />
    </div>
  );
};

// Student Form Modal Component
const StudentFormModal = ({
  isOpen,
  onClose,
  student,
  mentors,
  departments,
  onSubmit,
  loading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: student || {},
  });

  const isEditing = !!student;

  const onFormSubmit = (data) => {
    onSubmit(data);
    if (!isEditing) reset();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Student" : "Add New Student"}
      size="lg"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Student ID"
            {...register("id", { required: "Student ID is required" })}
            error={errors.id?.message}
            disabled={isEditing}
          />
          <Input
            label="Full Name"
            {...register("name", { required: "Name is required" })}
            error={errors.name?.message}
          />
        </div>

        <Input
          label="Email Address"
          type="email"
          {...register("email", {
            required: "Email is required",
            pattern: { value: /^\S+@\S+$/i, message: "Invalid email" },
          })}
          error={errors.email?.message}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Department
            </label>
            <select
              {...register("department", {
                required: "Department is required",
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Department</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && (
              <p className="mt-1 text-sm text-red-600">
                {errors.department.message}
              </p>
            )}
          </div>

          <Input
            label="Semester"
            type="number"
            min="1"
            max="8"
            {...register("semester", {
              required: "Semester is required",
              min: { value: 1, message: "Minimum semester is 1" },
              max: { value: 8, message: "Maximum semester is 8" },
            })}
            error={errors.semester?.message}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Phone Number"
            {...register("phone")}
            error={errors.phone?.message}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Assign Mentor
            </label>
            <select
              {...register("mentor_id")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Mentor</option>
              {mentors.map((mentor) => (
                <option key={mentor.id} value={mentor.id}>
                  {mentor.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Input
          label="Address"
          {...register("address")}
          error={errors.address?.message}
        />

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {isEditing ? "Update Student" : "Create Student"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// Assign Mentor Modal Component
const AssignMentorModal = ({
  isOpen,
  onClose,
  selectedStudents,
  mentors,
  onSubmit,
  loading,
}) => {
  const [selectedMentor, setSelectedMentor] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedMentor) {
      onSubmit(parseInt(selectedMentor));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Mentor">
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-gray-600">
          Assign a mentor to {selectedStudents.length} selected student
          {selectedStudents.length !== 1 ? "s" : ""}
        </p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Mentor
          </label>
          <select
            value={selectedMentor}
            onChange={(e) => setSelectedMentor(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">Choose a mentor</option>
            {mentors.map((mentor) => (
              <option key={mentor.id} value={mentor.id}>
                {mentor.name} ({mentor.student_count} students)
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Assign Mentor
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default Students;
