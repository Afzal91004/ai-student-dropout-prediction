// src/pages/Alerts.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Bell,
  AlertTriangle,
  CheckCircle,
  X,
  Search,
  Filter,
  Calendar,
  User,
  Eye,
  Trash2,
  RefreshCw,
  Plus,
  ChevronLeft,
  ChevronRight,
  Shield,
  Clock,
  FileText,
} from "lucide-react";
import { alertsAPI, studentsAPI } from "../services/api";
import { useAuthStore } from "../stores/authStore";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Badge from "../components/Badge";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { format, formatDistanceToNow } from "date-fns";
import clsx from "clsx";

const Alerts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedAlerts, setSelectedAlerts] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const { user, isAdmin } = useAuthStore();
  const queryClient = useQueryClient();

  // Get filters from URL params
  const currentPage = parseInt(searchParams.get("page")) || 1;
  const statusFilter = searchParams.get("status") || "all";
  const riskFilter = searchParams.get("risk_level") || "";
  const typeFilter = searchParams.get("alert_type") || "";
  const acknowledgedFilter = searchParams.get("acknowledged") || "all";

  // Fetch alerts
  const {
    data: alertsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: [
      "alerts",
      currentPage,
      statusFilter,
      riskFilter,
      typeFilter,
      acknowledgedFilter,
    ],
    queryFn: () =>
      alertsAPI.getAll({
        page: currentPage,
        limit: 20,
        status: statusFilter !== "all" ? statusFilter : undefined,
        risk_level: riskFilter,
        alert_type: typeFilter,
        acknowledged:
          acknowledgedFilter !== "all" ? acknowledgedFilter : undefined,
      }),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch alert statistics
  const { data: statsData } = useQuery({
    queryKey: ["alert-statistics"],
    queryFn: () => alertsAPI.getStatistics(30),
    refetchInterval: 60000,
  });

  const alerts = alertsData?.data?.alerts || [];
  const pagination = alertsData?.data?.pagination || {};
  const stats = statsData?.data || {};

  // Acknowledge alert mutation
  const acknowledgeMutation = useMutation({
    mutationFn: alertsAPI.acknowledge,
    onSuccess: () => {
      queryClient.invalidateQueries(["alerts"]);
      queryClient.invalidateQueries(["unacknowledged-alerts"]);
      toast.success("Alert acknowledged");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to acknowledge alert");
    },
  });

  // Bulk acknowledge mutation
  const bulkAcknowledgeMutation = useMutation({
    mutationFn: alertsAPI.bulkAcknowledge,
    onSuccess: (data) => {
      queryClient.invalidateQueries(["alerts"]);
      queryClient.invalidateQueries(["unacknowledged-alerts"]);
      setSelectedAlerts([]);
      toast.success(`${data.data.acknowledged_count} alerts acknowledged`);
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.error || "Failed to acknowledge alerts"
      );
    },
  });

  // Create alert mutation
  const createAlertMutation = useMutation({
    mutationFn: alertsAPI.create,
    onSuccess: () => {
      queryClient.invalidateQueries(["alerts"]);
      setShowCreateModal(false);
      toast.success("Alert created successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to create alert");
    },
  });

  // Delete alert mutation
  const deleteAlertMutation = useMutation({
    mutationFn: alertsAPI.delete,
    onSuccess: () => {
      queryClient.invalidateQueries(["alerts"]);
      toast.success("Alert deleted successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to delete alert");
    },
  });

  // Update URL params
  const updateFilters = (newFilters) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value && value !== "all") {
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

  // Handle alert selection
  const handleAlertSelect = (alertId) => {
    setSelectedAlerts((prev) =>
      prev.includes(alertId)
        ? prev.filter((id) => id !== alertId)
        : [...prev, alertId]
    );
  };

  const handleSelectAll = () => {
    if (selectedAlerts.length === alerts.length) {
      setSelectedAlerts([]);
    } else {
      setSelectedAlerts(alerts.map((a) => a.id));
    }
  };

  // Get alert icon and color
  const getAlertProps = (alert) => {
    const baseProps = {
      icon: Bell,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      borderColor: "border-blue-200",
    };

    switch (alert.risk_level) {
      case "high":
        return {
          ...baseProps,
          icon: AlertTriangle,
          bgColor: "bg-red-50",
          iconColor: "text-red-600",
          borderColor: "border-red-200",
        };
      case "medium":
        return {
          ...baseProps,
          bgColor: "bg-yellow-50",
          iconColor: "text-yellow-600",
          borderColor: "border-yellow-200",
        };
      case "low":
        return {
          ...baseProps,
          bgColor: "bg-green-50",
          iconColor: "text-green-600",
          borderColor: "border-green-200",
        };
      default:
        return baseProps;
    }
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Alerts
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
            Alerts & Notifications
          </h1>
          <p className="text-gray-600 mt-1">
            Monitor and manage system alerts and student notifications
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          {selectedAlerts.length > 0 && (
            <Button
              variant="secondary"
              onClick={() => bulkAcknowledgeMutation.mutate(selectedAlerts)}
              loading={bulkAcknowledgeMutation.isLoading}
              className="flex items-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Acknowledge ({selectedAlerts.length})</span>
            </Button>
          )}
          {isAdmin() && (
            <Button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Alert</span>
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => queryClient.invalidateQueries(["alerts"])}
            className="flex items-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Alerts
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.acknowledgment_stats?.total_alerts || 0}
                </p>
              </div>
              <Bell className="w-8 h-8 text-blue-600" />
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Unacknowledged
                </p>
                <p className="text-2xl font-bold text-red-600">
                  {(stats.acknowledgment_stats?.total_alerts || 0) -
                    (stats.acknowledgment_stats?.acknowledged_alerts || 0)}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Response Rate
                </p>
                <p className="text-2xl font-bold text-green-600">
                  {stats.acknowledgment_stats?.acknowledgment_rate || 0}%
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Avg Response Time
                </p>
                <p className="text-2xl font-bold text-blue-600">
                  {stats.avg_response_time_hours || 0}h
                </p>
              </div>
              <Clock className="w-8 h-8 text-blue-600" />
            </div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <select
            value={acknowledgedFilter}
            onChange={(e) => updateFilters({ acknowledged: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Alerts</option>
            <option value="false">Unacknowledged</option>
            <option value="true">Acknowledged</option>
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

          <select
            value={typeFilter}
            onChange={(e) => updateFilters({ alert_type: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value="risk_change">Risk Change</option>
            <option value="intervention">Intervention</option>
            <option value="email_alert">Email Alert</option>
            <option value="manual">Manual</option>
          </select>

          <div className="md:col-span-2">
            <Button
              variant="outline"
              onClick={() => {
                setSearchParams({});
                setSelectedAlerts([]);
              }}
              className="w-full flex items-center justify-center space-x-2"
            >
              <X className="w-4 h-4" />
              <span>Clear Filters</span>
            </Button>
          </div>
        </div>
      </Card>

      {/* Alerts List */}
      <Card padding="none">
        {isLoading ? (
          <div className="p-8">
            <LoadingSpinner />
          </div>
        ) : alerts.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No Alerts Found
            </h3>
            <p className="text-gray-600">
              {acknowledgedFilter !== "all" || riskFilter || typeFilter
                ? "Try adjusting your filters"
                : "All caught up! No new alerts at the moment."}
            </p>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="px-6 py-3 bg-gray-50 border-b flex items-center">
              <input
                type="checkbox"
                checked={selectedAlerts.length === alerts.length}
                onChange={handleSelectAll}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 mr-4"
              />
              <span className="text-sm font-medium text-gray-700">
                {selectedAlerts.length > 0
                  ? `${selectedAlerts.length} selected`
                  : "Select all"}
              </span>
            </div>

            {/* Alerts */}
            <div className="divide-y divide-gray-200">
              {alerts.map((alert, index) => {
                const alertProps = getAlertProps(alert);
                return (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={clsx(
                      "p-6 hover:bg-gray-50 transition-colors",
                      !alert.acknowledged && "bg-blue-50/30"
                    )}
                  >
                    <div className="flex items-start space-x-4">
                      <input
                        type="checkbox"
                        checked={selectedAlerts.includes(alert.id)}
                        onChange={() => handleAlertSelect(alert.id)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 mt-1"
                      />

                      <div
                        className={clsx("p-2 rounded-lg", alertProps.bgColor)}
                      >
                        <alertProps.icon
                          className={clsx("w-5 h-5", alertProps.iconColor)}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center space-x-2">
                            <h3 className="text-sm font-medium text-gray-900">
                              {alert.student_name}
                            </h3>
                            <Badge
                              variant={
                                alert.risk_level === "high"
                                  ? "danger"
                                  : alert.risk_level === "medium"
                                  ? "warning"
                                  : "success"
                              }
                              size="sm"
                            >
                              {alert.risk_level?.toUpperCase()}
                            </Badge>
                            <Badge variant="outline" size="sm">
                              {alert.alert_type?.replace("_", " ")}
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-xs text-gray-500">
                              {formatDistanceToNow(new Date(alert.sent_date), {
                                addSuffix: true,
                              })}
                            </span>
                            {!alert.acknowledged && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                New
                              </span>
                            )}
                          </div>
                        </div>

                        <p className="text-sm text-gray-700 mb-2">
                          {alert.message}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>Student: {alert.student_department}</span>
                            <span>
                              Sent to: {alert.sent_to_name || "System"}
                            </span>
                            {alert.acknowledged && (
                              <span>
                                Acknowledged by: {alert.acknowledged_by_name}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center space-x-2">
                            <Link
                              to={`/students/${alert.student_id}`}
                              className="text-blue-600 hover:text-blue-700"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>

                            {!alert.acknowledged && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  acknowledgeMutation.mutate(alert.id)
                                }
                                loading={acknowledgeMutation.isLoading}
                                className="flex items-center space-x-1"
                              >
                                <CheckCircle className="w-3 h-3" />
                                <span>Acknowledge</span>
                              </Button>
                            )}

                            {isAdmin() && (
                              <button
                                onClick={() =>
                                  deleteAlertMutation.mutate(alert.id)
                                }
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="px-6 py-4 border-t bg-gray-50 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing{" "}
                  {(pagination.current_page - 1) * pagination.per_page + 1} to{" "}
                  {Math.min(
                    pagination.current_page * pagination.per_page,
                    pagination.total_alerts
                  )}{" "}
                  of {pagination.total_alerts} alerts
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

      {/* Create Alert Modal */}
      <CreateAlertModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={(data) => createAlertMutation.mutate(data)}
        loading={createAlertMutation.isLoading}
      />
    </div>
  );
};

// Create Alert Modal Component
const CreateAlertModal = ({ isOpen, onClose, onSubmit, loading }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm();
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch students for selection
  const { data: studentsData } = useQuery({
    queryKey: ["students-search", searchTerm],
    queryFn: () => studentsAPI.getAll({ search: searchTerm, limit: 10 }),
    enabled: searchTerm.length > 2,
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
      title="Create Manual Alert"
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
                      {student.id} • {student.department}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Risk Level
            </label>
            <select
              {...register("risk_level", {
                required: "Risk level is required",
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Risk Level</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            {errors.risk_level && (
              <p className="mt-1 text-sm text-red-600">
                {errors.risk_level.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Alert Type
            </label>
            <select
              {...register("alert_type")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="manual">Manual Alert</option>
              <option value="intervention">Intervention Required</option>
              <option value="risk_change">Risk Level Change</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Alert Message
          </label>
          <textarea
            {...register("message", { required: "Message is required" })}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter alert message..."
          />
          {errors.message && (
            <p className="mt-1 text-sm text-red-600">
              {errors.message.message}
            </p>
          )}
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create Alert
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default Alerts;
