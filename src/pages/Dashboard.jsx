// src/pages/Dashboard.jsx
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Users,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  Clock,
  FileText,
  Shield,
  CheckCircle,
} from "lucide-react";
import { dashboardAPI } from "../services/api";
import { useAuthStore } from "../stores/authStore";
import Card from "../components/Card";
import Button from "../components/Button";
import Input from "../components/Input";
import Badge from "../components/Badge";
import LoadingSpinner from "../components/LoadingSpinner";
import Modal from "../components/Modal";
import { Link } from "react-router-dom";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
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

const Dashboard = () => {
  const { user, isAdmin } = useAuthStore();

  // Fetch dashboard data
  const { data: overviewData, isLoading: overviewLoading } = useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: () => dashboardAPI.overview(),
    refetchInterval: 60000, // Refetch every minute
  });

  const { data: trendsData, isLoading: trendsLoading } = useQuery({
    queryKey: ["risk-trends"],
    queryFn: () => dashboardAPI.riskTrends(30),
    refetchInterval: 300000, // Refetch every 5 minutes
  });

  const { data: highRiskData, isLoading: highRiskLoading } = useQuery({
    queryKey: ["high-risk-students"],
    queryFn: () => dashboardAPI.highRiskStudents(5),
    refetchInterval: 60000,
  });

  const { data: departmentsData, isLoading: departmentsLoading } = useQuery({
    queryKey: ["departments-stats"],
    queryFn: () => dashboardAPI.departments(),
    refetchInterval: 300000,
    enabled: isAdmin(),
  });

  const overview = overviewData?.data;
  const trends = trendsData?.data?.trends || [];
  const highRiskStudents = highRiskData?.data?.high_risk_students || [];
  const departments = departmentsData?.data?.departments || [];

  if (overviewLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  // Stats cards data
  const statsCards = [
    {
      title: "Total Students",
      value: overview?.total_students || 0,
      icon: Users,
      color: "blue",
      change: "+12% from last month",
    },
    {
      title: "High Risk Students",
      value:
        overview?.risk_distribution?.find((r) => r.risk_level === "high")
          ?.count || 0,
      icon: AlertTriangle,
      color: "red",
      change: "-5% from last week",
    },
    {
      title: "Attendance Issues",
      value: overview?.attendance_issues || 0,
      icon: Clock,
      color: "yellow",
      change: "+8% from last month",
    },
    {
      title: "Fee Defaulters",
      value: overview?.fee_defaulters || 0,
      icon: DollarSign,
      color: "orange",
      change: "-15% from last month",
    },
    {
      title: "Recent Alerts",
      value: overview?.recent_alerts || 0,
      icon: Shield,
      color: "purple",
      change: "+3% from last week",
    },
    {
      title: "Interventions",
      value: overview?.interventions_this_month || 0,
      icon: CheckCircle,
      color: "green",
      change: "+25% from last month",
    },
  ];

  const riskDistribution = overview?.risk_distribution || [];
  const pieColors = {
    low: "#22c55e",
    medium: "#f59e0b",
    high: "#ef4444",
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-gray-600">
          Here's what's happening with your students today.
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.05 }}
          >
            <Card hover className="relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {stat.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {stat.value.toLocaleString()}
                  </p>
                  <p
                    className={`text-sm mt-2 ${
                      stat.change.includes("+")
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {stat.change}
                  </p>
                </div>
                <div className={`p-3 rounded-full bg-${stat.color}-100`}>
                  <stat.icon className={`w-8 h-8 text-${stat.color}-600`} />
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Distribution Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Risk Distribution
              </h3>
              <Link
                to="/students"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View All Students →
              </Link>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {riskDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={pieColors[entry.risk_level]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name, props) => {
                      const riskLevel = props?.payload?.risk_level;
                      if (riskLevel && typeof riskLevel === "string") {
                        return [
                          value,
                          `${
                            riskLevel.charAt(0).toUpperCase() +
                            riskLevel.slice(1)
                          } Risk`,
                        ];
                      }
                      return [value, "Risk"];
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              {riskDistribution.map((item) => (
                <div key={item.risk_level} className="text-center">
                  <div
                    className={`w-4 h-4 rounded-full mx-auto mb-2`}
                    style={{ backgroundColor: pieColors[item.risk_level] }}
                  ></div>
                  <p className="text-sm font-medium text-gray-900 capitalize">
                    {item.risk_level} Risk
                  </p>
                  <p
                    className="text-lg font-bold"
                    style={{ color: pieColors[item.risk_level] }}
                  >
                    {item.count}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        {/* Risk Trends Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Risk Trends (30 Days)
              </h3>
              <div className="flex space-x-2">
                <Badge variant="danger" size="sm">
                  High
                </Badge>
                <Badge variant="warning" size="sm">
                  Medium
                </Badge>
                <Badge variant="success" size="sm">
                  Low
                </Badge>
              </div>
            </div>
            <div className="h-64">
              {trendsLoading ? (
                <div className="flex items-center justify-center h-full">
                  <LoadingSpinner />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) =>
                        new Date(value).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      }
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip
                      labelFormatter={(value) =>
                        new Date(value).toLocaleDateString()
                      }
                    />
                    <Line
                      type="monotone"
                      dataKey="high"
                      stroke="#ef4444"
                      strokeWidth={3}
                      name="High Risk"
                    />
                    <Line
                      type="monotone"
                      dataKey="medium"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      name="Medium Risk"
                    />
                    <Line
                      type="monotone"
                      dataKey="low"
                      stroke="#22c55e"
                      strokeWidth={3}
                      name="Low Risk"
                    />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* High Risk Students */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Students Requiring Attention
              </h3>
              <Link
                to="/alerts"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                View All Alerts →
              </Link>
            </div>
            <div className="space-y-3">
              {highRiskLoading ? (
                <LoadingSpinner />
              ) : highRiskStudents.length > 0 ? (
                highRiskStudents.map((student) => (
                  <Link
                    key={student.id}
                    to={`/students/${student.id}`}
                    className="block p-3 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {student.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {student.department} • Semester {student.semester}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant="danger" size="sm">
                            High Risk
                          </Badge>
                          <span className="text-sm text-gray-500">
                            Score: {student.total_score}/100
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                          <span className="text-red-600 font-bold text-sm">
                            {student.total_score}
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  <p className="text-gray-500">
                    No high-risk students at the moment
                  </p>
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Department Statistics (Admin Only) */}
        {isAdmin() && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Department Overview
                </h3>
                <Link
                  to="/mentors"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View Mentors →
                </Link>
              </div>
              <div className="space-y-3">
                {departmentsLoading ? (
                  <LoadingSpinner />
                ) : departments.length > 0 ? (
                  departments.slice(0, 5).map((dept) => (
                    <div
                      key={dept.department}
                      className="p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">
                          {dept.department}
                        </h4>
                        <span className="text-sm text-gray-500">
                          {dept.total_students} students
                        </span>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <span className="text-sm text-gray-600">
                            {dept.high_risk} high
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                          <span className="text-sm text-gray-600">
                            {dept.medium_risk} medium
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <span className="text-sm text-gray-600">
                            {dept.low_risk} low
                          </span>
                        </div>
                      </div>
                      <div className="mt-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 h-2 rounded-full"
                            style={{
                              width: `${Math.min(
                                ((dept.high_risk +
                                  dept.medium_risk +
                                  dept.low_risk) /
                                  dept.total_students) *
                                  100,
                                100
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-gray-500 py-4">
                    No department data available
                  </p>
                )}
              </div>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/upload"
              className="flex items-center p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors group"
            >
              <FileText className="w-8 h-8 text-blue-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <h4 className="font-medium text-gray-900">Upload Data</h4>
                <p className="text-sm text-gray-500">Import student records</p>
              </div>
            </Link>

            <Link
              to="/students?risk_level=high"
              className="flex items-center p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors group"
            >
              <AlertTriangle className="w-8 h-8 text-red-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <h4 className="font-medium text-gray-900">
                  High Risk Students
                </h4>
                <p className="text-sm text-gray-500">View critical cases</p>
              </div>
            </Link>

            <Link
              to="/alerts"
              className="flex items-center p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors group"
            >
              <Shield className="w-8 h-8 text-yellow-600 mr-3 group-hover:scale-110 transition-transform" />
              <div>
                <h4 className="font-medium text-gray-900">View Alerts</h4>
                <p className="text-sm text-gray-500">Check notifications</p>
              </div>
            </Link>

            {isAdmin() && (
              <Link
                to="/mentors"
                className="flex items-center p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors group"
              >
                <Users className="w-8 h-8 text-green-600 mr-3 group-hover:scale-110 transition-transform" />
                <div>
                  <h4 className="font-medium text-gray-900">Manage Mentors</h4>
                  <p className="text-sm text-gray-500">Assign and monitor</p>
                </div>
              </Link>
            )}
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Dashboard;
