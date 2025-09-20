// src/components/Card.jsx
import { motion } from "framer-motion";
import clsx from "clsx";

const Card = ({
  children,
  className,
  padding = "md",
  hover = false,
  ...props
}) => {
  const paddings = {
    none: "",
    sm: "p-4",
    md: "p-6",
    lg: "p-8",
  };

  return (
    <motion.div
      whileHover={
        hover ? { y: -2, boxShadow: "0 10px 25px -3px rgba(0, 0, 0, 0.1)" } : {}
      }
      className={clsx(
        "bg-white rounded-lg shadow-sm border border-gray-200",
        paddings[padding],
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
