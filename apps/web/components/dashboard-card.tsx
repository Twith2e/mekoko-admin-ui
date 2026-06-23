"use client"

export function DashboardCard({
  title,
  value,
  subValue,
  color,
}: {
  title: string
  value: string
  subValue: string
  color?: string
}) {
  return (
    <div className="w-full rounded-[12px] bg-white p-6 shadow-md">
      <h2 className="mb-2 text-xs font-semibold">{title}</h2>
      <p className={`text-3xl font-semibold ${color ? `text-[${color}]` : ""}`}>
        {value}
        <span className="ml-1.5 text-xs">{subValue}</span>
      </p>
    </div>
  )
}
