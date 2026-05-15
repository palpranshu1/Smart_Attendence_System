import { motion } from 'framer-motion';

const Card = ({ children, className = '', hover = false, ...props }) => {
  return (
    <motion.div
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : {}}
      className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm ${hover && 'hover:shadow-lg dark:hover:shadow-indigo-900/10'} transition-shadow ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;
