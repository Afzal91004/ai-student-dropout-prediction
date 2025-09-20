// src/pages/StudentDetail.jsx
import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  User,
  GraduationCap,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Clock,
  Plus,
  Edit,
  BarChart3,
  PieChart,
  FileText,
  CheckCircle,
  XCircle,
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
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format } from "date-fns";

const StudentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isMentor } = useAuthStore();
  const queryClient = useQueryClient();
  const [showInterventionModal, setShowInterventionModal] = useState(false);

  // Fetch student details
  const {
    data: studentData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["student-detail", id],
    queryFn: () => studentsAPI.getById(id),
  });

  // Create intervention mutation
  const createInterventionMutation = useMutation({
    mutationFn: (data) =>
      mentorsAPI.createIntervention(user.id, {
        ...data,
        student_id: id,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries(["student-detail", id]);
      setShowInterventionModal(false);
      toast.success("Intervention recorded successfully");
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.error || "Failed to record intervention"
      );
    },
  });

  // Recalculate risk mutation
  const recalculateRiskMutation = useMutation({
    mutationFn: () => studentsAPI.calculateRisk(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["student-detail", id]);
      toast.success("Risk score recalculated successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to recalculate risk");
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading student details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Student
          </h3>
          <p className="text-gray-600 mb-4">{error.message}</p>
          <Button onClick={() => navigate("/students")}>
            Back to Students
          </Button>
        </div>
      </div>
    );
  }

  const {
    student,
    risk_summary,
    attendance_records,
    grade_records,
    fee_records,
    interventions,
    risk_history,
  } = studentData.data;

  // Risk badge props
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

  // Prepare chart data
  const riskHistoryChart =
    risk_history
      ?.map((r) => ({
        date: format(new Date(r.calculated_date), "MMM dd"),
        score: r.total_score,
        level: r.risk_level,
      }))
      .reverse() || [];

  const attendanceChart =
    attendance_records?.map((r) => ({
      subject: r.subject,
      attendance: r.attendance_percentage,
    })) || [];

  const gradesChart =
    grade_records?.map((r) => ({
      subject: r.subject,
      score: r.score,
      attempts: r.attempts,
    })) || [];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            onClick={() => navigate("/students")}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Students</span>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{student.name}</h1>
            <p className="text-gray-600">
              {student.id} • {student.department}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {isMentor() && (
            <Button
              onClick={() => setShowInterventionModal(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Record Intervention</span>
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => recalculateRiskMutation.mutate()}
            loading={recalculateRiskMutation.isLoading}
            className="flex items-center space-x-2"
          >
            <TrendingUp className="w-4 h-4" />
            <span>Recalculate Risk</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Student Info Card */}
        <div className="lg:col-span-1">
          <Card>
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-blue-600">
                  {student.name.charAt(0)}
                </span>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                {student.name}
              </h2>
              <p className="text-gray-600">{student.id}</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <span className="text-gray-900">
                  {student.email || "No email"}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gray-400" />
                <span className="text-gray-900">
                  {student.phone || "No phone"}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <GraduationCap className="w-5 h-5 text-gray-400" />
                <span className="text-gray-900">
                  {student.department} • Semester {student.semester}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-gray-400" />
                <span className="text-gray-900">
                  Mentor: {student.mentor_name || "Unassigned"}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-gray-400" />
                <span className="text-gray-900">
                  {student.address || "No address"}
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <span className="text-gray-900">
                  Joined:{" "}
                  {student.admission_date
                    ? format(new Date(student.admission_date), "MMM dd, yyyy")
                    : "Unknown"}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Status
                </span>
                <Badge className={`status-${student.status}`}>
                  {student.status?.charAt(0).toUpperCase() +
                    student.status?.slice(1)}
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Risk Assessment */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                Risk Assessment
              </h3>
              <Badge {...getRiskBadgeProps(risk_summary?.riskLevel)} size="lg">
                {risk_summary?.riskLevel?.toUpperCase() || "UNKNOWN"} RISK
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">
                  {risk_summary?.totalScore || 0}
                </div>
                <div className="text-sm text-gray-600">Total Score</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {risk_summary?.attendanceScore || 0}
                </div>
                <div className="text-sm text-gray-600">Attendance</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {risk_summary?.academicScore || 0}
                </div>
                <div className="text-sm text-gray-600">Academic</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <div className="text-2xl font-bold text-orange-600">
                  {risk_summary?.financialScore || 0}
                </div>
                <div className="text-sm text-gray-600">Financial</div>
              </div>
            </div>

            {/* Risk History Chart */}
            {riskHistoryChart.length > 0 && (
              <div>
                <h4 className="text-md font-medium text-gray-900 mb-4">
                  Risk Score Trend
                </h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={riskHistoryChart}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Academic Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Attendance Records
          </h3>
          {attendance_records?.length > 0 ? (
            <>
              <div className="h-64 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip
                      formatter={(value) => [`${value}%`, "Attendance"]}
                    />
                    <Bar dataKey="attendance" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {attendance_records.slice(0, 5).map((record, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-2 bg-gray-50 rounded"
                  >
                    <span className="text-sm font-medium">
                      {record.subject}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">
                        {record.month}
                      </span>
                      <Badge
                        variant={
                          record.attendance_percentage >= 75
                            ? "success"
                            : "danger"
                        }
                      >
                        {record.attendance_percentage}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No attendance records available</p>
            </div>
          )}
        </Card>

        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Grade Records
          </h3>
          {grade_records?.length > 0 ? (
            <>
              <div className="h-64 mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={gradesChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="subject" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2">
                {grade_records.slice(0, 5).map((record, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-2 bg-gray-50 rounded"
                  >
                    <span className="text-sm font-medium">
                      {record.subject}
                    </span>
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant={record.score >= 60 ? "success" : "danger"}
                      >
                        {record.score}/{record.max_score || 100}
                      </Badge>
                      {record.attempts > 1 && (
                        <Badge variant="warning" size="sm">
                          {record.attempts} attempts
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No grade records available</p>
            </div>
          )}
        </Card>
      </div>

      {/* Fee Records and Interventions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Fee Records
          </h3>
          {fee_records?.length > 0 ? (
            <div className="space-y-3">
              {fee_records.map((record, index) => (
                <div
                  key={index}
                  className="p-3 border border-gray-200 rounded-lg"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-gray-900">
                      {record.fee_type || "Tuition"} - {record.semester}
                    </span>
                    <Badge className={`payment-${record.status}`}>
                      {record.status}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Amount Due:</span> ₹
                      {record.amount_due?.toLocaleString()}
                    </div>
                    <div>
                      <span className="font-medium">Amount Paid:</span> ₹
                      {(record.amount_paid || 0).toLocaleString()}
                    </div>
                    <div>
                      <span className="font-medium">Outstanding:</span> ₹
                      {(
                        record.amount_due - (record.amount_paid || 0)
                      ).toLocaleString()}
                    </div>
                    <div>
                      <span className="font-medium">Due Date:</span>{" "}
                      {record.due_date
                        ? format(new Date(record.due_date), "MMM dd, yyyy")
                        : "N/A"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No fee records available</p>
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Interventions
            </h3>
            {isMentor() && (
              <Button
                size="sm"
                onClick={() => setShowInterventionModal(true)}
                className="flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </Button>
            )}
          </div>
          {interventions?.length > 0 ? (
            <div className="space-y-3">
              {interventions.map((intervention) => (
                <div
                  key={intervention.id}
                  className="p-3 border border-gray-200 rounded-lg"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900">
                      {intervention.action_taken}
                    </h4>
                    <Badge
                      className={`intervention-${intervention.status}`}
                      size="sm"
                    >
                      {intervention.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {intervention.description}
                  </p>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>By: {intervention.mentor_name}</span>
                    <span>
                      {format(new Date(intervention.date), "MMM dd, yyyy")}
                    </span>
                  </div>
                  {intervention.follow_up_date && (
                    <div className="mt-2 text-xs text-blue-600">
                      Follow-up:{" "}
                      {format(
                        new Date(intervention.follow_up_date),
                        "MMM dd, yyyy"
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">No interventions recorded</p>
              {isMentor() && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowInterventionModal(true)}
                  className="mt-2"
                >
                  Record First Intervention
                </Button>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Intervention Modal */}
      <InterventionModal
        isOpen={showInterventionModal}
        onClose={() => setShowInterventionModal(false)}
        onSubmit={(data) => createInterventionMutation.mutate(data)}
        loading={createInterventionMutation.isLoading}
        studentName={student.name}
      />
    </div>
  );
};

// Intervention Modal Component
const InterventionModal = ({
  isOpen,
  onClose,
  onSubmit,
  loading,
  studentName,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  const onFormSubmit = (data) => {
    onSubmit(data);
    reset();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Record Intervention - ${studentName}`}
      size="lg"
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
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

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Outcome (Optional)
          </label>
          <textarea
            {...register("outcome")}
            rows={2}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Describe the outcome or results..."
          />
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

export default StudentDetail;
