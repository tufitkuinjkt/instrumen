import { motion } from 'framer-motion';

export default function Card({
  children,
  className = '',
  animate = true,
  delay = 0,
  padding = 'p-5 sm:p-6',
}) {
  const baseClass = `bg-white border border-slate-200/80 shadow-sm rounded-2xl ${padding} ${className}`;

  if (!animate) {
    return <div className={baseClass}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay, ease: 'easeOut' }}
      className={baseClass}
    >
      {children}
    </motion.div>
  );
}
