import {
  BatteryCharging,
  CalendarCheck,
  CarFront,
  Cog,
  Disc3,
  Droplets,
  Gauge,
  Hammer,
  type LucideIcon,
  type LucideProps,
  ShieldCheck,
  Snowflake,
  Sparkles,
  SprayCan,
  SteeringWheel,
  Wrench,
  Zap,
} from 'lucide-react'

import type { ServiceIconName } from '@/lib/constants'

const ICONS: Record<ServiceIconName, LucideIcon> = {
  Wrench,
  Cog,
  Droplets,
  SprayCan,
  CarFront,
  ShieldCheck,
  Disc3,
  SteeringWheel,
  Snowflake,
  BatteryCharging,
  Gauge,
  CalendarCheck,
  Hammer,
  Sparkles,
  Zap,
}

/** Thin silver line icon for a service (name chosen in /admin). */
export function ServiceIcon({ name, ...props }: LucideProps & { name: string | null | undefined }) {
  const Icon = (name && ICONS[name as ServiceIconName]) || Wrench
  return <Icon strokeWidth={1.5} aria-hidden="true" {...props} />
}
