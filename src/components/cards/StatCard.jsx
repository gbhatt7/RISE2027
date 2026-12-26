import Box from "../ui/Box"

/** Reusable editorial metric stat card. */
export default function StatCard({ value, label }) {
  return (
    <Box variant="glass" radius="xl" padding="none" className="px-5 py-6 sm:px-6 sm:py-7">
      <span className="font-display block text-3xl font-semibold tracking-[-0.05em] text-accent tabular-nums sm:text-4xl">
        {value}
      </span>
      <span className="mt-2 block text-xs font-medium text-muted sm:text-sm">{label}</span>
    </Box>
  )
}
