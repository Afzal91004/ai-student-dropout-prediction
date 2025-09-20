import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import clsx from "clsx";

const LoadingSpinner = ({ size = "md", className, text = "Loading..." }) => {
  const sizes = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
    xl: "w-16 h-16",
  };

  return (
    <div
      className={clsx("flex flex-col items-center justify-center", className)}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      >
        <Loader2 className={clsx("text-blue-600", sizes[size])} />
      </motion.div>
      {text && <p className="mt-2 text-sm text-gray-500">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
