// src/pages/Settings.jsx
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  User,
  Lock,
  Bell,
  Database,
  Shield,
  Settings as SettingsIcon,
  Save,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle,
  Info,
  Download,
  Upload,
  RefreshCw,
  Trash2,
  Mail,
  Phone,
  Building,
  Calendar,
  Edit3,
  Key,
  Globe,
  Palette,
} from "lucide-react";
import { authAPI, dashboardAPI } from "../services/api";
import { useAuthStore } from "../stores/authStore";
// import {
//   Card,
//   Button,
//   Input,
//   Badge,
//   LoadingSpinner,
//   Modal,
// } from "../components";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Badge from "../components/Badge";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import clsx from "clsx";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  const { user, isAdmin, updateProfile } = useAuthStore();
  const queryClient = useQueryClient();

  const tabs = [
    {
      id: "profile",
      name: "Profile",
      icon: User,
      description: "Manage your personal information",
    },
    {
      id: "security",
      name: "Security",
      icon: Lock,
      description: "Password and security settings",
    },
    {
      id: "notifications",
      name: "Notifications",
      icon: Bell,
      description: "Configure alerts and emails",
    },
    ...(isAdmin()
      ? [
          {
            id: "system",
            name: "System",
            icon: Database,
            description: "System configuration and data management",
          },
          {
            id: "advanced",
            name: "Advanced",
            icon: Shield,
            description: "Advanced administrative settings",
          },
        ]
      : []),
  ];

  const currentTab = tabs.find((tab) => tab.id === activeTab);

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">
          Manage your account preferences and system configuration
        </p>
      </div>

      {/* Tab Navigation */}
      <Card>
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={clsx(
                  "group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap",
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                )}
              >
                <tab.icon
                  className={clsx(
                    "mr-2 h-5 w-5",
                    activeTab === tab.id
                      ? "text-blue-500"
                      : "text-gray-400 group-hover:text-gray-500"
                  )}
                />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                {currentTab?.name}
              </h2>
              <p className="text-gray-600">{currentTab?.description}</p>
            </div>

            {activeTab === "profile" && <ProfileSettings />}
            {activeTab === "security" && (
              <SecuritySettings
                onPasswordChange={() => setShowPasswordModal(true)}
              />
            )}
            {activeTab === "notifications" && <NotificationSettings />}
            {activeTab === "system" && isAdmin() && (
              <SystemSettings onExport={() => setShowExportModal(true)} />
            )}
            {activeTab === "advanced" && isAdmin() && <AdvancedSettings />}
          </motion.div>
        </div>
      </Card>

      {/* Password Change Modal */}
      <PasswordChangeModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />

      {/* Export Data Modal */}
      <ExportDataModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
};

// Profile Settings Component
const ProfileSettings = () => {
  const { user, updateProfile } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      department: user?.department || "",
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      setIsEditing(false);
      toast.success("Profile updated successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to update profile");
    },
  });

  const onSubmit = (data) => {
    updateProfileMutation.mutate(data);
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      {/* Profile Picture Section */}
      <div className="flex items-center space-x-6">
        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
          <span className="text-2xl font-bold text-blue-600">
            {user?.name?.charAt(0) || "U"}
          </span>
        </div>
        <div>
          <h3 className="text-lg font-medium text-gray-900">{user?.name}</h3>
          <p className="text-gray-600 capitalize">
            {user?.role} • {user?.department}
          </p>
          <p className="text-sm text-gray-500">
            Member since{" "}
            {new Date(user?.created_at || Date.now()).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            {...register("name", { required: "Name is required" })}
            error={errors.name?.message}
            disabled={!isEditing}
          />

          <Input
            label="Email Address"
            type="email"
            {...register("email", {
              required: "Email is required",
              pattern: { value: /^\S+@\S+$/i, message: "Invalid email" },
            })}
            error={errors.email?.message}
            disabled={!isEditing}
          />
        </div>

        <Input
          label="Department"
          {...register("department", { required: "Department is required" })}
          error={errors.department?.message}
          disabled={!isEditing}
        />

        <div className="flex items-center space-x-3 pt-4">
          {isEditing ? (
            <>
              <Button
                type="submit"
                loading={updateProfileMutation.isLoading}
                className="flex items-center space-x-2"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                disabled={updateProfileMutation.isLoading}
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={() => setIsEditing(true)}
              className="flex items-center space-x-2"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </Button>
          )}
        </div>
      </form>

      {/* Account Information */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Account Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <User className="w-5 h-5 text-gray-400" />
              <span className="font-medium text-gray-700">User ID</span>
            </div>
            <p className="text-gray-900">{user?.id}</p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Shield className="w-5 h-5 text-gray-400" />
              <span className="font-medium text-gray-700">Role</span>
            </div>
            <Badge className="capitalize">{user?.role}</Badge>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span className="font-medium text-gray-700">Joined</span>
            </div>
            <p className="text-gray-900">
              {new Date(user?.created_at || Date.now()).toLocaleDateString(
                "en-US",
                {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                }
              )}
            </p>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Building className="w-5 h-5 text-gray-400" />
              <span className="font-medium text-gray-700">Department</span>
            </div>
            <p className="text-gray-900">{user?.department}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Security Settings Component
const SecuritySettings = ({ onPasswordChange }) => {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);

  return (
    <div className="space-y-6">
      {/* Password Section */}
      <div className="border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Password</h3>
            <p className="text-gray-600">Manage your account password</p>
          </div>
          <Button
            onClick={onPasswordChange}
            className="flex items-center space-x-2"
          >
            <Key className="w-4 h-4" />
            <span>Change Password</span>
          </Button>
        </div>

        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span>
            Password was last updated on {new Date().toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Security Recommendations */}
      <div className="border border-yellow-200 rounded-lg p-6 bg-yellow-50">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-medium text-yellow-800">
              Security Recommendations
            </h3>
            <ul className="mt-2 list-disc list-inside text-sm text-yellow-700 space-y-1">
              <li>Use a strong password with at least 8 characters</li>
              <li>
                Include uppercase, lowercase, numbers, and special characters
              </li>
              <li>Don't reuse passwords from other accounts</li>
              <li>Change your password regularly (every 3-6 months)</li>
              <li>Never share your password with others</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Session Management */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Active Sessions
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
            <div>
              <p className="font-medium text-gray-900">Current Session</p>
              <p className="text-sm text-gray-600">
                {navigator.userAgent.includes("Chrome")
                  ? "Chrome"
                  : navigator.userAgent.includes("Firefox")
                  ? "Firefox"
                  : navigator.userAgent.includes("Safari")
                  ? "Safari"
                  : "Unknown Browser"}{" "}
                •{new Date().toLocaleDateString()}
              </p>
            </div>
            <Badge variant="success">Active</Badge>
          </div>
        </div>
      </div>
    </div>
  );
};

// Notification Settings Component
const NotificationSettings = () => {
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [riskAlerts, setRiskAlerts] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(true);
  const [systemUpdates, setSystemUpdates] = useState(false);

  const saveNotificationSettings = () => {
    // In a real app, this would save to the backend
    toast.success("Notification preferences saved");
  };

  return (
    <div className="space-y-6">
      {/* Email Notifications */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Email Notifications
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Risk Alerts</p>
              <p className="text-sm text-gray-600">
                Get notified when student risk levels change
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={riskAlerts}
                onChange={(e) => setRiskAlerts(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Weekly Reports</p>
              <p className="text-sm text-gray-600">
                Receive weekly summary reports
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={weeklyReports}
                onChange={(e) => setWeeklyReports(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">System Updates</p>
              <p className="text-sm text-gray-600">
                Get notified about system maintenance and updates
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={systemUpdates}
                onChange={(e) => setSystemUpdates(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>

        <div className="mt-6">
          <Button
            onClick={saveNotificationSettings}
            className="flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </Button>
        </div>
      </div>

      {/* In-App Notifications */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          In-App Notifications
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Desktop Notifications</p>
              <p className="text-sm text-gray-600">
                Show browser notifications for important alerts
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (Notification.permission === "default") {
                  Notification.requestPermission().then((permission) => {
                    if (permission === "granted") {
                      toast.success("Desktop notifications enabled");
                    }
                  });
                }
              }}
            >
              {Notification.permission === "granted" ? "Enabled" : "Enable"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

// System Settings Component (Admin Only)
const SystemSettings = ({ onExport }) => {
  const [riskThresholds, setRiskThresholds] = useState({
    high: 60,
    medium: 30,
    attendance: 75,
  });

  const saveSystemSettings = () => {
    toast.success("System settings saved");
  };

  return (
    <div className="space-y-6">
      {/* Risk Calculation Settings */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Risk Calculation Settings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              High Risk Threshold
            </label>
            <input
              type="number"
              value={riskThresholds.high}
              onChange={(e) =>
                setRiskThresholds({
                  ...riskThresholds,
                  high: parseInt(e.target.value),
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
              max="100"
            />
            <p className="text-xs text-gray-500 mt-1">
              Students with scores above this are high risk
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Medium Risk Threshold
            </label>
            <input
              type="number"
              value={riskThresholds.medium}
              onChange={(e) =>
                setRiskThresholds({
                  ...riskThresholds,
                  medium: parseInt(e.target.value),
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
              max="100"
            />
            <p className="text-xs text-gray-500 mt-1">
              Students with scores above this are medium risk
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Attendance Threshold (%)
            </label>
            <input
              type="number"
              value={riskThresholds.attendance}
              onChange={(e) =>
                setRiskThresholds({
                  ...riskThresholds,
                  attendance: parseInt(e.target.value),
                })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="0"
              max="100"
            />
            <p className="text-xs text-gray-500 mt-1">
              Minimum attendance percentage required
            </p>
          </div>
        </div>

        <div className="mt-6">
          <Button
            onClick={saveSystemSettings}
            className="flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </Button>
        </div>
      </div>

      {/* Data Management */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Data Management
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            onClick={onExport}
            variant="outline"
            className="flex items-center justify-center space-x-2 p-4 h-auto"
          >
            <Download className="w-5 h-5" />
            <div className="text-left">
              <div className="font-medium">Export Data</div>
              <div className="text-sm text-gray-600">
                Download system data as CSV
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="flex items-center justify-center space-x-2 p-4 h-auto"
            onClick={() => (window.location.href = "/upload")}
          >
            <Upload className="w-5 h-5" />
            <div className="text-left">
              <div className="font-medium">Import Data</div>
              <div className="text-sm text-gray-600">
                Upload CSV files to update records
              </div>
            </div>
          </Button>
        </div>
      </div>

      {/* System Information */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          System Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-700">Version</div>
            <div className="text-gray-900">v1.0.0</div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-700">Environment</div>
            <div className="text-gray-900">Production</div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-700">Last Updated</div>
            <div className="text-gray-900">
              {new Date().toLocaleDateString()}
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="font-medium text-gray-700">Database</div>
            <div className="text-gray-900">SQLite</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Advanced Settings Component (Admin Only)
const AdvancedSettings = () => {
  const [showDangerZone, setShowDangerZone] = useState(false);

  return (
    <div className="space-y-6">
      {/* API Configuration */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          API Configuration
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Rate Limit (requests per hour)
            </label>
            <input
              type="number"
              defaultValue={100}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session Timeout (minutes)
            </label>
            <input
              type="number"
              defaultValue={60}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Backup Configuration */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Backup Configuration
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Automatic Backups</p>
              <p className="text-sm text-gray-600">
                Create daily database backups
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" defaultChecked className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="border border-red-200 rounded-lg p-6 bg-red-50">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-medium text-red-900">Danger Zone</h3>
            <p className="text-red-700">Irreversible and destructive actions</p>
          </div>
          <Button
            variant="outline"
            onClick={() => setShowDangerZone(!showDangerZone)}
            className="border-red-300 text-red-700 hover:bg-red-100"
          >
            {showDangerZone ? "Hide" : "Show"}
          </Button>
        </div>

        {showDangerZone && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-white">
              <div>
                <p className="font-medium text-red-900">
                  Reset All Risk Scores
                </p>
                <p className="text-sm text-red-700">
                  Recalculate risk scores for all students
                </p>
              </div>
              <Button
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-100 flex items-center space-x-2"
                onClick={() => {
                  if (
                    confirm(
                      "Are you sure? This will recalculate all risk scores."
                    )
                  ) {
                    toast.success("Risk scores recalculation started");
                  }
                }}
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reset</span>
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg bg-white">
              <div>
                <p className="font-medium text-red-900">Clear All Alerts</p>
                <p className="text-sm text-red-700">
                  Delete all system alerts and notifications
                </p>
              </div>
              <Button
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-100 flex items-center space-x-2"
                onClick={() => {
                  if (confirm("Are you sure? This action cannot be undone.")) {
                    toast.success("All alerts cleared");
                  }
                }}
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Password Change Modal Component
const PasswordChangeModal = ({ isOpen, onClose }) => {
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
  } = useForm();
  const newPassword = watch("newPassword");

  const changePasswordMutation = useMutation({
    mutationFn: (data) => {
      // This would call the API to change password
      return new Promise((resolve) => {
        setTimeout(() => resolve(), 1000);
      });
    },
    onSuccess: () => {
      toast.success("Password changed successfully");
      reset();
      onClose();
    },
    onError: () => {
      toast.error("Failed to change password");
    },
  });

  const onSubmit = (data) => {
    changePasswordMutation.mutate(data);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change Password">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="relative">
          <Input
            label="Current Password"
            type={showPasswords.current ? "text" : "password"}
            {...register("currentPassword", {
              required: "Current password is required",
            })}
            error={errors.currentPassword?.message}
          />
          <button
            type="button"
            className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
            onClick={() =>
              setShowPasswords({
                ...showPasswords,
                current: !showPasswords.current,
              })
            }
          >
            {showPasswords.current ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="relative">
          <Input
            label="New Password"
            type={showPasswords.new ? "text" : "password"}
            {...register("newPassword", {
              required: "New password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
            })}
            error={errors.newPassword?.message}
          />
          <button
            type="button"
            className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
            onClick={() =>
              setShowPasswords({ ...showPasswords, new: !showPasswords.new })
            }
          >
            {showPasswords.new ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="relative">
          <Input
            label="Confirm New Password"
            type={showPasswords.confirm ? "text" : "password"}
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (value) =>
                value === newPassword || "Passwords do not match",
            })}
            error={errors.confirmPassword?.message}
          />
          <button
            type="button"
            className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
            onClick={() =>
              setShowPasswords({
                ...showPasswords,
                confirm: !showPasswords.confirm,
              })
            }
          >
            {showPasswords.confirm ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            loading={changePasswordMutation.isLoading}
            className="flex items-center space-x-2"
          >
            <Key className="w-4 h-4" />
            <span>Change Password</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// Export Data Modal Component
const ExportDataModal = ({ isOpen, onClose }) => {
  const [exportFormat, setExportFormat] = useState("csv");
  const [includePersonalData, setIncludePersonalData] = useState(false);

  const exportMutation = useMutation({
    mutationFn: (format) => dashboardAPI.export(format),
    onSuccess: (data) => {
      // Create and download file
      const blob = new Blob([data.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `student-data-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);

      toast.success("Data exported successfully");
      onClose();
    },
    onError: () => {
      toast.error("Failed to export data");
    },
  });

  const handleExport = () => {
    exportMutation.mutate(exportFormat);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export System Data">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Export Format
          </label>
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="includePersonalData"
            checked={includePersonalData}
            onChange={(e) => setIncludePersonalData(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
          />
          <label
            htmlFor="includePersonalData"
            className="text-sm text-gray-700"
          >
            Include personal data (emails, phone numbers)
          </label>
        </div>

        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-yellow-700">
              <p className="font-medium">Data Privacy Notice</p>
              <p>
                This export will contain sensitive student information. Please
                handle with care and follow your organization's data protection
                policies.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleExport}
            loading={exportMutation.isLoading}
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Data</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default Settings;
