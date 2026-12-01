import { useCallback, useEffect, useState } from 'react'

import { Alert, Button, Paper, Stack, TextField, Typography } from '@mui/material'
import CheckIcon from '@mui/icons-material/Check'
import RefreshIcon from '@mui/icons-material/Refresh'
import SaveIcon from '@mui/icons-material/Save'

import { onState, readParameters, saveParameters, writeParameters } from '../services/robot'
import useAction from '../hooks/useAction'
import useBalancing from '../hooks/useBalancing'
import useLinkState from '../hooks/useLinkState'

const PARAMETERS = [
  { name: 'k1', label: 'k1 · Angle gain', hint: 'Stiffness around the balance point' },
  { name: 'k2', label: 'k2 · Angular velocity gain', hint: 'Damping against oscillation' },
  { name: 'k3', label: 'k3 · Wheel speed gain', hint: 'Keeps the wheel below its speed limit' },
  { name: 'targetAngle', label: 'Target angle (°)', hint: 'Balance point' },
]

const format = value => String(Number(value.toPrecision(6)))
const toFields = parameters => Object.fromEntries(PARAMETERS.map(({ name }) => [name, format(parameters[name])]))
const isValid = value => value.trim() !== '' && Number.isFinite(Number(value))

export default function ParametersPanel() {
  const linkState = useLinkState()
  const [robotValues, setRobotValues] = useState(null)
  const [values, setValues] = useState(null)
  const [unsaved, setUnsaved] = useState(false)
  const { busy, message, run } = useAction()
  const balancing = useBalancing()

  const isConnected = linkState === 'connected'
  const editable = isConnected && values && !busy

  const refresh = useCallback(async () => {
    const fields = toFields(await readParameters())
    setRobotValues(fields)
    setValues(fields)
  }, [])

  const load = useCallback(() => run(refresh), [run, refresh])

  useEffect(() => onState(state => {
    if (state === 'connecting') {
      setUnsaved(false)
    } else if (state === 'connected') {
      load()
    }
  }), [load])

  const names = values ? PARAMETERS.map(({ name }) => name) : []
  const invalid = names.filter(name => !isValid(values[name]))
  const changed = names.filter(name => isValid(values[name]) && Number(values[name]) !== Number(robotValues[name]))

  const handleApply = event => {
    event.preventDefault()
    run(async () => {
      await writeParameters(Object.fromEntries(changed.map(name => [name, Number(values[name])])))
      await refresh()
      setUnsaved(true)
    }, 'Applied. Not saved to flash yet.')
  }

  const handleSave = () => run(async () => {
    await saveParameters()
    setUnsaved(false)
  }, 'Saved to flash.')

  return (
    <Stack component={Paper} spacing={2} sx={{ width: { md: 300 }, p: 2, overflowY: 'auto' }}>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h6" component="h2">
          Parameters
        </Typography>
        <Button
          title="Reload the values from the robot"
          size="small"
          startIcon={<RefreshIcon />}
          disabled={!isConnected || busy}
          onClick={load}
        >
          Reload
        </Button>
      </Stack>

      <Stack component="form" spacing={2} onSubmit={handleApply}>
        {PARAMETERS.map(({ name, label, hint }) => {
          const isInvalid = invalid.includes(name)
          return (
            <TextField
              key={name}
              label={label}
              helperText={isInvalid ? 'Not a number' : hint}
              value={values?.[name] ?? ''}
              error={isInvalid}
              disabled={!editable}
              onChange={event => setValues(current => ({ ...current, [name]: event.target.value }))}
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            />
          )
        })}

        <Stack direction="row" spacing={1}>
          <Button
            type="submit"
            variant="contained"
            startIcon={<CheckIcon />}
            disabled={!editable || changed.length === 0 || invalid.length > 0}
          >
            Apply
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={!isConnected || busy || balancing}
            onClick={handleSave}
          >
            Save
          </Button>
        </Stack>

        {isConnected && (balancing || unsaved) && (
          <Typography variant="body2" color="textSecondary">
            {balancing
              ? 'Lay the robot down to save: writing flash would stop the motor.'
              : 'Applied values are lost on restart until you save them.'}
          </Typography>
        )}
      </Stack>

      {message && <Alert severity={message.severity}>{message.text}</Alert>}
    </Stack>
  )
}
