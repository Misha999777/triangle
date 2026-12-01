import { useEffect, useMemo, useRef, useState } from 'react'

import { Box, Card, CardContent, CardHeader, Chip, Stack, ToggleButton, Typography } from '@mui/material'

import { onSamples, onState, onStats } from '../services/robot'
import useBalancing from '../hooks/useBalancing'
import TelemetryChart from './TelemetryChart'

const WINDOW_SECONDS = 60
const READOUT_INTERVAL_MS = 100

const COLORS = ['#2a78d6', '#eb6834', '#1baf7a']

const SIGNALS = [
  { key: 'angle', label: 'Angle', unit: '°', digits: 2, chart: 'angle', slot: 0 },
  { key: 'targetAngle', label: 'Target', unit: '°', digits: 2, chart: 'angle', slot: 1, dashed: true },
  { key: 'error', label: 'Error', unit: '°', digits: 2, chart: 'angle', slot: 2 },
  { key: 'angularVelocity', label: 'Gyro', unit: '°/s', digits: 1, chart: 'velocity', slot: 0 },
  { key: 'wheelVelocity', label: 'Wheel', unit: '°/s', digits: 0, chart: 'velocity', slot: 1 },
  { key: 'torque', label: 'Torque', unit: ' V', digits: 2, chart: 'torque', slot: 0 },
]

const CHARTS = [
  { id: 'angle', title: 'Angle (°)' },
  { id: 'velocity', title: 'Angular velocity (°/s)' },
  { id: 'torque', title: 'Torque (V)' },
]

const latestOf = data => Object.fromEntries(Object.entries(data).map(([key, values]) => [key, values.at(-1)]))
const emptyData = () => Object.fromEntries(['time', ...SIGNALS.map(s => s.key)].map(key => [key, []]))

function append(data, samples) {
  for (const sample of samples) {
    const values = { ...sample, error: sample.angle - sample.targetAngle, wheelVelocity: sample.wheelVelocity * 180 / Math.PI }
    for (const key of Object.keys(data)) {
      data[key].push(values[key])
    }
  }

  const firstKept = data.time.findIndex(t => t >= data.time.at(-1) - WINDOW_SECONDS)
  if (firstKept > 0) {
    for (const values of Object.values(data)) {
      values.splice(0, firstKept)
    }
  }
}

export default function TelemetryPanel() {
  const balancing = useBalancing()
  const dataRef = useRef(emptyData())
  const [latest, setLatest] = useState({})
  const [stats, setStats] = useState(null)
  const [selection, setSelection] = useState(['angle', 'targetAngle'])

  const charts = useMemo(() => CHARTS
    .map(chart => ({ ...chart, series: SIGNALS.filter(s => s.chart === chart.id && selection.includes(s.key)) }))
    .filter(chart => chart.series.length > 0), [selection])

  useEffect(() => {
    onState(state => {
      if (state === 'connecting') {
        dataRef.current = emptyData()
        setLatest({})
      }
    })
    onStats(setStats)
  }, [])

  useEffect(() => {
    const unsubscribe = onSamples(samples => append(dataRef.current, samples))
    const timer = setInterval(() => setLatest(latestOf(dataRef.current)), READOUT_INTERVAL_MS)

    return () => {
      unsubscribe()
      clearInterval(timer)
    }
  }, [])

  const toggle = key => setSelection(current =>
    current.includes(key) ? current.filter(k => k !== key) : [...current, key])

  return (
    <Stack component={Card} sx={{ flex: 1 }}>
      <CardHeader
        title="Telemetry"
        action={(
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', height: 24 }}>
            {stats && (
              <Typography variant="caption" color="textSecondary">
                {stats.rate} Hz · {stats.dropped} dropped
              </Typography>
            )}
            {balancing && <Chip size="small" color="success" label="Balancing" />}
          </Stack>
        )}
      />
      <CardContent component={Stack} spacing={1.5} sx={{ flex: 1 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 0.5 }}>
          {SIGNALS.map(signal => {
            const plotted = selection.includes(signal.key)
            const value = latest[signal.key]
            return (
              <ToggleButton
                key={signal.key}
                value={signal.key}
                selected={plotted}
                onChange={() => toggle(signal.key)}
                title={plotted ? 'Hide from the chart' : 'Show on the chart'}
                sx={{ flexDirection: 'column', alignItems: 'flex-start' }}
              >
                <Typography
                  variant="caption"
                  color="textSecondary"
                  sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
                >
                  <Box
                    sx={{
                      width: '1em',
                      borderTop: `2px ${signal.dashed ? 'dashed' : 'solid'}`,
                      borderColor: plotted ? COLORS[signal.slot] : 'text.disabled',
                    }}
                  />
                  {signal.label}
                </Typography>
                <Typography variant="h6" color="textPrimary">
                  {value == null ? '—' : `${value.toFixed(signal.digits)}${signal.unit}`}
                </Typography>
              </ToggleButton>
            )
          })}
        </Box>

        <Stack spacing={1} sx={{ flex: 1 }}>
          {charts.map((chart, i) => (
            <TelemetryChart
              key={chart.id}
              title={chart.title}
              series={chart.series}
              colors={COLORS}
              showTime={i === charts.length - 1}
              dataRef={dataRef}
            />
          ))}
        </Stack>
      </CardContent>
    </Stack>
  )
}
