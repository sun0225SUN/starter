'use client'

import {
  ChevronDown,
  MailWarning,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts'
import { isUserRole } from '@/shared/auth/roles'
import { cn } from '@/shared/lib/cn'
import { useIsMobile } from '@/shared/lib/use-mobile'
import { Button } from '@/shared/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/shared/ui/chart'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/ui/collapsible'
import { type ManagedUser, summarize } from '../model/directory'

export interface UsersMetricsData {
  total: number
  verified: number
  admins: number
  unverified: number
}

export function UsersMetrics({
  metrics,
  users,
  filterRole,
  onRole,
}: {
  metrics: UsersMetricsData
  users: ManagedUser[]
  filterRole: string
  onRole: (role: string) => void
}) {
  const t = useTranslations('dashboardUsers')
  const verifiedRate =
    metrics.total > 0 ? Math.round((metrics.verified / metrics.total) * 100) : 0

  const locale = useLocale()
  const { months, roles } = useMemo(() => summarize(users, new Date()), [users])
  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'short' })
  const mobile = useIsMobile()
  const [expanded, setExpanded] = useState(false)
  const trend = months.map(({ date, count }) => ({
    month: monthLabel.format(date),
    count,
  }))
  const breakdown = roles.map(({ role, count }) => ({
    role,
    count,
    name: isUserRole(role) ? t(`role-${role}`) : role,
    fill:
      role === 'admin'
        ? 'var(--color-blue-500)'
        : role === 'super_admin'
          ? 'var(--color-violet-500)'
          : 'var(--color-slate-400)',
  }))
  const cards = [
    {
      key: 'total',
      label: t('metric-total'),
      value: metrics.total,
      hint: t('metric-total-hint'),
      icon: Users,
      tone: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    {
      key: 'verified',
      label: t('metric-verified'),
      value: metrics.verified,
      hint: t('metric-verified-hint', { rate: verifiedRate }),
      icon: UserCheck,
      tone: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      key: 'admins',
      label: t('metric-admins'),
      value: metrics.admins,
      hint: t('metric-admins-hint'),
      icon: ShieldCheck,
      tone: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    },
    {
      key: 'unverified',
      label: t('metric-unverified'),
      value: metrics.unverified,
      hint: t('metric-unverified-hint'),
      icon: MailWarning,
      tone: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
  ]

  return (
    <div className='grid gap-3'>
      <div className='grid grid-cols-2 gap-3 @3xl:grid-cols-4'>
        {cards.map(({ key, label, value, hint, icon: Icon, tone }) => (
          <Card key={key} className='gap-1 py-4 shadow-xs'>
            <CardHeader className='flex-row items-center justify-between gap-1 px-4 max-sm:min-h-10'>
              <CardDescription className='max-sm:text-xs'>
                {label}
              </CardDescription>
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-lg',
                  tone,
                )}
              >
                <Icon aria-hidden className='size-4' />
              </span>
            </CardHeader>
            <CardContent className='flex flex-col gap-1 px-4'>
              <strong className='text-2xl font-semibold tracking-tight tabular-nums'>
                {value.toLocaleString(locale)}
              </strong>
              <span className='text-muted-foreground text-xs'>{hint}</span>
            </CardContent>
          </Card>
        ))}
      </div>
      <Collapsible open={!mobile || expanded} onOpenChange={setExpanded}>
        <CollapsibleTrigger
          render={
            <Button
              variant='outline'
              className='w-full justify-between md:hidden'
            />
          }
        >
          {t('charts')}
          <ChevronDown
            data-icon='inline-end'
            className={cn(expanded && 'rotate-180')}
          />
        </CollapsibleTrigger>
        <CollapsibleContent className='grid min-w-0 gap-3 max-md:pt-3 @3xl:grid-cols-[minmax(0,1.55fr)_minmax(19rem,1fr)]'>
          <Card className='min-w-0 gap-3 py-4 shadow-xs'>
            <CardHeader className='flex-row items-center justify-between px-4'>
              <CardTitle className='text-sm'>{t('trend')}</CardTitle>
              <CardDescription className='text-xs'>
                {t('months')}
              </CardDescription>
            </CardHeader>
            <CardContent className='px-3'>
              <ChartContainer
                className='h-36 w-full'
                config={{
                  count: {
                    label: t('metric-total'),
                    color: 'var(--color-blue-500)',
                  },
                }}
              >
                <AreaChart
                  data={trend}
                  margin={{ left: 0, right: 16, top: 10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id='registration-fill'
                      x1='0'
                      y1='0'
                      x2='0'
                      y2='1'
                    >
                      <stop
                        offset='0%'
                        stopColor='var(--color-count)'
                        stopOpacity={0.25}
                      />
                      <stop
                        offset='100%'
                        stopColor='var(--color-count)'
                        stopOpacity={0.02}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} strokeDasharray='4 4' />
                  <XAxis
                    dataKey='month'
                    axisLine={false}
                    tickLine={false}
                    tickMargin={8}
                    padding={{ left: 10, right: 8 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickCount={Math.min(
                      4,
                      1 + Math.max(1, ...trend.map((point) => point.count)),
                    )}
                    width='auto'
                    axisLine={false}
                    tickLine={false}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    dataKey='count'
                    type='monotone'
                    strokeWidth={2}
                    stroke='var(--color-count)'
                    fill='url(#registration-fill)'
                    dot={{ r: 3, fill: 'var(--card)' }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card className='min-w-0 gap-3 py-4 shadow-xs'>
            <CardHeader className='px-4'>
              <CardTitle className='text-sm'>{t('distribution')}</CardTitle>
            </CardHeader>
            <CardContent className='flex flex-1 items-center justify-evenly gap-2 px-3'>
              <div className='relative shrink-0'>
                <ChartContainer
                  className='size-28 @5xl:size-36'
                  config={{ count: { label: t('metric-total') } }}
                >
                  <PieChart>
                    <ChartTooltip
                      content={<ChartTooltipContent hideLabel nameKey='name' />}
                    />
                    <Pie
                      data={breakdown.filter((r) => r.count)}
                      nameKey='name'
                      dataKey='count'
                      innerRadius='74%'
                      outerRadius='98%'
                      strokeWidth={0}
                      paddingAngle={2}
                      isAnimationActive={false}
                    />
                  </PieChart>
                </ChartContainer>
                <span className='pointer-events-none absolute inset-0 grid place-items-center text-xl font-semibold tabular-nums'>
                  {metrics.total}
                </span>
              </div>
              <div className='flex max-w-60 flex-1 flex-col gap-1'>
                {breakdown.map(({ role, count, name, fill }) => (
                  <Button
                    key={role}
                    variant={filterRole === role ? 'secondary' : 'ghost'}
                    aria-pressed={filterRole === role}
                    onClick={() => onRole(filterRole === role ? 'all' : role)}
                    className='justify-start gap-2'
                  >
                    <span
                      className='size-2 rounded-full'
                      style={{ backgroundColor: fill }}
                    />
                    {name}
                    <span className='ml-auto tabular-nums'>{count}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
