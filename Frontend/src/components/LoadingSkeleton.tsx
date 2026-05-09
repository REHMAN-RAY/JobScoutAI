import { motion } from 'framer-motion'

export function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((index) => (
        <motion.div
          key={index}
          className="h-40 rounded-3xl bg-slate-200 dark:bg-slate-800"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.2 }}
        />
      ))}
    </div>
  )
}
