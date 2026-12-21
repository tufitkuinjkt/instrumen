import { motion } from 'framer-motion';

const CARD_VARIANTS = {
  default: 'bg-white border-slate-200/80 text-slate-900',
  navy: 'bg-navy-700 border-navy-800 text-white',
};

export default function Card({
  children,
  variant = 'default',
  className = '',
  animate = true,
  delay = 0,
  padding = 'p-5 sm:p-6',
}) {
  const variantClass = CARD_VARIANTS[variant] || CARD_VARIANTS.default;
  const baseClass = `${variantClass} border shadow-sm rounded-2xl ${padding} ${className}`;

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
