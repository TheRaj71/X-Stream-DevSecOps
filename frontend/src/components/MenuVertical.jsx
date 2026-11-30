import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router-dom";

const MotionLink = motion(Link);

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
    },
  },
  exit: {
    opacity: 0,
    x: -30,
    transition: {
      duration: 0.2,
    },
  },
};

export const MenuVertical = ({
  menuItems = [],
  color = "#00d4ff",
  skew = 0,
  onItemClick = () => {},
}) => {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="flex w-fit flex-col gap-6 px-10 py-6"
    >
      {menuItems.map((item, index) => (
        <motion.div
          key={`${item.href}-${index}`}
          variants={itemVariants}
          className="group/nav flex items-center gap-3 cursor-pointer text-white"
          initial="initial"
          whileHover="hover"
          onClick={() => onItemClick(item)}
        >
          <motion.div
            variants={{
              initial: { x: "-100%", opacity: 0 },
              hover: { x: 0, opacity: 1 },
            }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="z-0 flex items-center justify-center"
            style={{ color }}
          >
            <FiArrowRight className="w-8 h-8 md:w-10 md:h-10" strokeWidth={3} />
          </motion.div>
          <MotionLink
            to={item.href}
            variants={{
              initial: { x: -40, color: "rgba(255,255,255,0.9)" },
              hover: { x: 0, color, skewX: skew },
            }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="no-underline text-3xl md:text-4xl lg:text-5xl"
            style={{ fontFamily: "'Luckiest Guy', cursive" }}
          >
            {item.label}
          </MotionLink>
        </motion.div>
      ))}
    </motion.div>
  );
};
