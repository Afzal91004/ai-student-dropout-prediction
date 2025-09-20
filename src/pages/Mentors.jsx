// src/pages/Mentors.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  UserCheck,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Eye,
  Edit,
  BarChart3,
  Mail,
  Phone,
  Building,
  Award,
  Target,
  Activity,
} from "lucide-react";
import { mentorsAPI, studentsAPI } from "../services/api";
import { useAuthStore } from "../stores/authStore";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Badge from "../components/Badge";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format } from "date-fns";
import clsx from "clsx";

// Utility function moved outside components - यह सभी components में accessible होगा
const getWorkloadColor = (studentCount, maxCapacity = 50) => {
  const percentage = (studentCount / maxCapacity) * 100;

  if (percentage >= 90) {
    return "red"; // Overloaded
  } else if (percentage >= 70) {
    return "yellow"; // High load
  } else if (percentage >= 40) {
    return "blue"; // Medium load
  } else {
    return "green"; // Light load
  }
};

// Workload level to color mapping - string values के लिए
const getWorkloadLevelColor = (workloadLevel) => {
  switch (workloadLevel) {
    case "high":
      return "text-red-600";
    case "medium":
      return "text-yellow-600";
    case "low":
      return "text-green-600";
    default:
      return "text-gray-600";
  }
};

const Mentors = () => {
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [showInterventionModal, setShowInterventionModal] = useState(false);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' or 'list'

  const { user, isAdmin } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch mentors
  const {
    data: mentorsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["mentors"],
    queryFn: () => mentorsAPI.getAll(),
    enabled: isAdmin(), // Only admins can see all mentors
  });

  // Fetch current mentor details if user is a mentor
  const { data: currentMentorData } = useQuery({
    queryKey: ["mentor-detail", user?.id],
    queryFn: () => mentorsAPI.getById(user.id),
    enabled: !isAdmin() && user?.role === "mentor",
  });

  const mentors = mentorsData?.data?.mentors || [];
  const currentMentor = currentMentorData?.data || null;

  // Create intervention mutation
  const createInterventionMutation = useMutation({
    mutationFn: ({ mentorId, data }) =>
      mentorsAPI.createIntervention(mentorId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["mentors"]);
      queryClient.invalidateQueries(["mentor-detail"]);
      setShowInterventionModal(false);
      toast.success("Intervention recorded successfully");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.error || "Failed to record intervention"
      );
    },
  });

  if (!isAdmin() && user?.role === "mentor") {
    // Show mentor's own dashboard
    return <MentorDashboard mentor={currentMentor} />;
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Mentors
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
          <h1 className="text-2xl font-bold text-gray-900">
            Mentors & Interventions
          </h1>
          <p className="text-gray-600 mt-1">
            Manage mentors, track workloads, and monitor interventions
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={clsx(
                "px-3 py-1 rounded text-sm font-medium transition-colors",
                viewMode === "grid"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600"
              )}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={clsx(
                "px-3 py-1 rounded text-sm font-medium transition-colors",
                viewMode === "list"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600"
              )}
            >
              List
            </button>
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Mentors</p>
              <p className="text-2xl font-bold text-gray-900">
                {mentors.length}
              </p>
            </div>
            <UserCheck className="w-8 h-8 text-blue-600" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Total Students
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {mentors.reduce((sum, mentor) => sum + mentor.student_count, 0)}
              </p>
            </div>
            <Users className="w-8 h-8 text-green-600" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Avg Students/Mentor
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {mentors.length > 0
                  ? Math.round(
                      mentors.reduce(
                        (sum, mentor) => sum + mentor.student_count,
                        0
                      ) / mentors.length
                    )
                  : 0}
              </p>
            </div>
            <Target className="w-8 h-8 text-purple-600" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">High Workload</p>
              <p className="text-2xl font-bold text-red-600">
                {mentors.filter((m) => m.student_count > 40).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </Card>
      </div>

      {/* Mentors List/Grid */}
      {isLoading ? (
        <Card>
          <LoadingSpinner />
        </Card>
      ) : mentors.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Mentors Found
            </h3>
            <p className="text-gray-600">
              No mentors are currently registered in the system.
            </p>
          </div>
        </Card>
      ) : (
        <div
          className={clsx(
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              : "space-y-4"
          )}
        >
          {mentors.map((mentor, index) => (
            <MentorCard
              key={mentor.id}
              mentor={mentor}
              index={index}
              viewMode={viewMode}
              onViewDetails={() => setSelectedMentor(mentor)}
            />
          ))}
        </div>
      )}

      {/* Mentor Details Modal */}
      <MentorDetailsModal
        mentor={selectedMentor}
        isOpen={!!selectedMentor}
        onClose={() => setSelectedMentor(null)}
        onCreateIntervention={() => setShowInterventionModal(true)}
      />

      {/* Create Intervention Modal */}
      <CreateInterventionModal
        isOpen={showInterventionModal}
        onClose={() => setShowInterventionModal(false)}
        mentorId={selectedMentor?.id}
        onSubmit={(data) =>
          createInterventionMutation.mutate({
            mentorId: selectedMentor.id,
            data,
          })
        }
        loading={createInterventionMutation.isLoading}
      />
    </div>
  );
};

// Mentor Card Component - अब utility functions accessible हैं
const MentorCard = ({ mentor, index, viewMode, onViewDetails }) => {
  const workloadLevel =
    mentor.student_count > 40
      ? "high"
      : mentor.student_count > 25
      ? "medium"
      : "low";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card
        hover
        className={viewMode === "list" ? "flex items-center p-4" : ""}
      >
        {viewMode === "grid" ? (
          <>
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-lg font-semibold text-blue-600">
                  {mentor.name.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {mentor.name}
                </h3>
                <p className="text-gray-600">{mentor.department}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-xl font-bold text-gray-900">
                  {mentor.student_count}
                </div>
                <div className="text-sm text-gray-600">Students</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div
                  className={clsx(
                    "text-xl font-bold",
                    getWorkloadLevelColor(workloadLevel) // Fixed: अब proper function use हो रहा है
                  )}
                >
                  {workloadLevel.toUpperCase()}
                </div>
                <div className="text-sm text-gray-600">Workload</div>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                {mentor.email}
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Calendar className="w-4 h-4 mr-2" />
                Joined {format(new Date(mentor.created_at), "MMM yyyy")}
              </div>
            </div>

            <Button
              onClick={onViewDetails}
              className="w-full flex items-center justify-center space-x-2"
            >
              <Eye className="w-4 h-4" />
              <span>View Details</span>
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-center space-x-4 flex-1">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-semibold text-blue-600">
                  {mentor.name.charAt(0)}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{mentor.name}</h3>
                <p className="text-sm text-gray-600">{mentor.department}</p>
              </div>
            </div>

            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-lg font-bold text-gray-900">
                  {mentor.student_count}
                </div>
                <div className="text-xs text-gray-600">Students</div>
              </div>
              {/* Fixed: Badge के लिए proper variant use करें */}
              <Badge
                variant={
                  workloadLevel === "high"
                    ? "destructive"
                    : workloadLevel === "medium"
                    ? "warning"
                    : "success"
                }
              >
                {workloadLevel}
              </Badge>
              <Button size="sm" onClick={onViewDetails}>
                <Eye className="w-4 h-4" />
              </Button>
            </div>
          </>
        )}
      </Card>
    </motion.div>
  );
};

// Mentor Details Modal Component
const MentorDetailsModal = ({
  mentor,
  isOpen,
  onClose,
  onCreateIntervention,
}) => {
  const { data: mentorDetails, isLoading } = useQuery({
    queryKey: ["mentor-detail", mentor?.id],
    queryFn: () => mentorsAPI.getDashboard(mentor.id),
    enabled: !!mentor?.id && isOpen,
  });

  if (!mentor) return null;

  const details = mentorDetails?.data || {};
  const {
    student_metrics = {},
    intervention_metrics = {},
    students_needing_attention = [],
    recent_activity = [],
  } = details;

  const riskDistribution = [
    {
      name: "High Risk",
      value: student_metrics.high_risk_students || 0,
      color: "#ef4444",
    },
    {
      name: "Medium Risk",
      value: student_metrics.medium_risk_students || 0,
      color: "#f59e0b",
    },
    {
      name: "Low Risk",
      value: student_metrics.low_risk_students || 0,
      color: "#22c55e",
    },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${mentor.name} - Mentor Dashboard`}
      size="xl"
    >
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="space-y-6">
          {/* Mentor Info */}
          <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-xl font-bold text-blue-600">
                {mentor.name.charAt(0)}
              </span>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900">
                {mentor.name}
              </h2>
              <p className="text-gray-600">{mentor.department}</p>
              <p className="text-sm text-gray-500">{mentor.email}</p>
            </div>
            <Button
              onClick={onCreateIntervention}
              className="flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Intervention</span>
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {student_metrics.total_students || 0}
              </div>
              <div className="text-sm text-gray-600">Total Students</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {student_metrics.high_risk_students || 0}
              </div>
              <div className="text-sm text-gray-600">High Risk</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {intervention_metrics.completed || 0}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {intervention_metrics.pending || 0}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Risk Distribution */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Student Risk Distribution
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={riskDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                    >
                      {riskDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Students Needing Attention */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Students Needing Attention
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {students_needing_attention.length > 0 ? (
                  students_needing_attention.map((student) => (
                    <div
                      key={student.id}
                      className="p-3 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {student.name}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {student.department}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge variant="destructive">High Risk</Badge>
                          <div className="text-sm text-gray-500 mt-1">
                            Score: {student.total_score}/100
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500">
                    No students requiring immediate attention
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Activity
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {recent_activity.length > 0 ? (
                recent_activity.slice(0, 10).map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded"
                  >
                    <div className="flex items-center space-x-2">
                      {activity.type === "intervention" ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-yellow-600" />
                      )}
                      <span className="text-sm">
                        {activity.student_name}: {activity.description}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {format(new Date(activity.date), "MMM dd")}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 text-gray-500">
                  No recent activity
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

// Mentor Dashboard for individual mentors
const MentorDashboard = ({ mentor }) => {
  if (!mentor) {
    return (
      <div className="p-6">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {mentor.mentor?.name}! 👋
        </h1>
        <p className="text-gray-600 mt-2">
          Here's your mentor dashboard overview
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {mentor.statistics?.total_students || 0}
            </div>
            <div className="text-sm text-gray-600">Your Students</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {mentor.statistics?.high_risk_students || 0}
            </div>
            <div className="text-sm text-gray-600">High Risk</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {mentor.recent_interventions?.filter(
                (i) => i.status === "completed"
              ).length || 0}
            </div>
            <div className="text-sm text-gray-600">Completed Actions</div>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {mentor.recent_interventions?.filter(
                (i) => i.status === "pending"
              ).length || 0}
            </div>
            <div className="text-sm text-gray-600">Pending Actions</div>
          </div>
        </Card>
      </div>

      <div className="text-center">
        <Link to="/students">
          <Button size="lg" className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <span>View Your Students</span>
          </Button>
        </Link>
      </div>
    </div>
  );
};

// Create Intervention Modal Component
const CreateInterventionModal = ({
  isOpen,
  onClose,
  mentorId,
  onSubmit,
  loading,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch students for the mentor
  const { data: studentsData } = useQuery({
    queryKey: ["mentor-students", mentorId, searchTerm],
    queryFn: () =>
      studentsAPI.getAll({ mentor_id: mentorId, search: searchTerm }),
    enabled: !!mentorId && isOpen,
  });

  const students = studentsData?.data?.students || [];

  const onFormSubmit = (data) => {
    onSubmit(data);
    reset();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Record New Intervention"
      size="lg"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Student
          </label>
          <Input
            placeholder="Search for student..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {students.length > 0 && (
            <div className="mt-2 border border-gray-200 rounded-lg max-h-48 overflow-y-auto">
              {students.map((student) => (
                <label
                  key={student.id}
                  className="flex items-center p-3 hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="radio"
                    {...register("student_id", {
                      required: "Please select a student",
                    })}
                    value={student.id}
                    className="w-4 h-4 text-blue-600 mr-3"
                  />
                  <div>
                    <div className="font-medium">{student.name}</div>
                    <div className="text-sm text-gray-500">
                      {student.id} • {student.department} • Risk:{" "}
                      {student.risk_level || "Unknown"}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          )}
          {errors.student_id && (
            <p className="mt-1 text-sm text-red-600">
              {errors.student_id.message}
            </p>
          )}
        </div>

        <Input
          label="Action Taken"
          placeholder="e.g., Counseling session, Academic support, Parent meeting"
          {...register("action_taken", { required: "Action is required" })}
          error={errors.action_taken?.message}
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <textarea
            {...register("description", {
              required: "Description is required",
            })}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe the intervention in detail..."
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Follow-up Date (Optional)"
            type="date"
            {...register("follow_up_date")}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              {...register("status")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Record Intervention
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default Mentors;
