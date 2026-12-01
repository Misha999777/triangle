import { useEffect, useRef } from 'react'

import { Box, useTheme } from '@mui/material'
import uPlot from 'uplot'

import { onSamples } from '../services/robot'

export default function TelemetryChart({ title, series, colors, showTime, dataRef }) {
  const theme = useTheme()
  const elementRef = useRef(null)

  useEffect(() => {
    const element = elementRef.current
    const font = `12px ${theme.typography.fontFamily}`
    const line = { stroke: theme.palette.divider, width: 1 }
    const axis = { stroke: theme.palette.text.secondary, font, labelFont: font, grid: line, ticks: line }
    const size = () => ({ width: element.clientWidth, height: element.clientHeight })
    const toData = () => [dataRef.current.time, ...series.map(s => dataRef.current[s.key])]

    const plot = new uPlot({
      ...size(),
      scales: { x: { time: false } },
      axes: [
        showTime
          ? { ...axis, label: 'Time (s)' }
          : { ...axis, size: 8, values: (_, splits) => splits.map(() => '') },
        { ...axis, label: title },
      ],
      series: [
        {},
        ...series.map(signal => ({
          stroke: colors[signal.slot],
          width: 2,
          dash: signal.dashed ? [6, 4] : undefined,
          points: { show: false },
        })),
      ],
      legend: { show: false },
      cursor: { y: false, drag: { x: false, y: false }, sync: { key: 'telemetry' } },
    }, toData(), element)

    let frame = 0
    const unsubscribe = onSamples(() => {
      frame ||= requestAnimationFrame(() => {
        frame = 0
        plot.setData(toData())
      })
    })
    const observer = new ResizeObserver(() => plot.setSize(size()))
    observer.observe(element)

    return () => {
      unsubscribe()
      cancelAnimationFrame(frame)
      observer.disconnect()
      plot.destroy()
    }
  }, [theme, title, series, colors, showTime, dataRef])

  return (
    <Box sx={{ flex: 1, aspectRatio: { xs: 1.75, md: 'auto' }, position: 'relative' }}>
      <Box ref={elementRef} sx={{ position: 'absolute', inset: 0 }} />
    </Box>
  )
}
