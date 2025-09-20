// src/pages/Login.jsx
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { Eye, EyeOff, LogIn, Shield, Users, TrendingUp } from "lucide-react";
import { useAuthStore } from "../stores/authStore";
import Button from "../components/Button";
import Input from "../components/Input";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, register, loading, user } = useAuthStore();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  // Redirect if already logged in
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const onSubmit = async (data) => {
    let result;
    if (isRegistering) {
      result = await register(data);
    } else {
      result = await login(data.email, data.password);
    }

    if (result.success) {
      reset();
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    reset();
    setShowPassword(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 flex items-center justify-center p-4">
      <div className="max-w-6xl w-full grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden lg:block text-white space-y-8"
        >
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                <Shield className="w-8 h-8 text-blue-200" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Student Risk Assessment</h1>
                <p className="text-blue-200">
                  Rajasthan Technical Education Department
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-semibold">
              Empowering Education Through Data
            </h2>
            <p className="text-blue-100 text-lg leading-relaxed">
              Our comprehensive dashboard helps educators identify at-risk
              students early, enabling timely interventions and improving
              academic outcomes across technical institutions in Rajasthan.
            </p>

            <div className="grid grid-cols-1 gap-4">
              <div className="flex items-center space-x-3 bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                <TrendingUp className="w-6 h-6 text-green-300" />
                <div>
                  <h3 className="font-semibold">Real-time Risk Assessment</h3>
                  <p className="text-sm text-blue-200">
                    Monitor student performance indicators
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                <Users className="w-6 h-6 text-yellow-300" />
                <div>
                  <h3 className="font-semibold">Mentor Collaboration</h3>
                  <p className="text-sm text-blue-200">
                    Coordinate interventions and support
                  </p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Side - Login Form */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-auto lg:mx-0"
        >
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
              <LogIn className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">
              {isRegistering ? "Create Account" : "Welcome Back"}
            </h2>
            <p className="text-gray-600 mt-2">
              {isRegistering
                ? "Join the student risk assessment platform"
                : "Sign in to your account to continue"}
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {isRegistering && (
              <>
                <Input
                  label="Full Name"
                  placeholder="Enter your full name"
                  {...registerField("name", {
                    required: "Name is required",
                    minLength: {
                      value: 2,
                      message: "Name must be at least 2 characters",
                    },
                  })}
                  error={errors.name?.message}
                />

                <Input
                  label="Department"
                  placeholder="e.g., Computer Science"
                  {...registerField("department", {
                    required: "Department is required",
                  })}
                  error={errors.department?.message}
                />
              </>
            )}

            <Input
              label="Email Address"
              type="email"
              placeholder="your.email@rajasthan.edu.in"
              {...registerField("email", {
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: "Please enter a valid email address",
                },
              })}
              error={errors.email?.message}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? "text" : "password"}
                placeholder={
                  isRegistering
                    ? "Create a strong password"
                    : "Enter your password"
                }
                {...registerField("password", {
                  required: "Password is required",
                  ...(isRegistering && {
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  }),
                })}
                error={errors.password?.message}
              />
              <button
                type="button"
                className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>

            <Button
              type="submit"
              className="w-full"
              loading={loading}
              disabled={loading}
            >
              {isRegistering ? "Create Account" : "Sign In"}
            </Button>
          </form>

          <div className="mt-6">
            <div className="text-center">
              <button
                type="button"
                onClick={toggleMode}
                className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                {isRegistering
                  ? "Already have an account? Sign in"
                  : "Don't have an account? Sign up"}
              </button>
            </div>
          </div>

          {/* Demo Credentials */}
          {!isRegistering && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200"
            >
              <h3 className="text-sm font-semibold text-gray-700 mb-2">
                Demo Credentials
              </h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Admin:</span>
                  <span className="font-mono">
                    admin@rajasthan.edu.in / admin123
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Mentor:</span>
                  <span className="font-mono">
                    mentor1@rajasthan.edu.in / mentor123
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
