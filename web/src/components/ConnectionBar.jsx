import { Alert, Button, Chip, Link, Stack, Typography } from '@mui/material'
import BluetoothIcon from '@mui/icons-material/Bluetooth'
import BluetoothDisabledIcon from '@mui/icons-material/BluetoothDisabled'

import { connect, disconnect, isSupported } from '../services/robot'
import useAction from '../hooks/useAction'
import useLinkState from '../hooks/useLinkState'

const STATE_CHIPS = {
  disconnected: { color: 'default', label: 'Disconnected' },
  connecting: { color: 'warning', label: 'Connecting…' },
  connected: { color: 'success', label: 'Connected' },
  reconnecting: { color: 'warning', label: 'Reconnecting…' },
}

export default function ConnectionBar() {
  const linkState = useLinkState()
  const { busy, message, run } = useAction()

  const supported = isSupported()
  const chip = STATE_CHIPS[linkState]

  return (
    <>
      <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: 'center' }}>
        <Typography variant="h6" component="h1">
          Triangle
        </Typography>

        {linkState === 'disconnected' ? (
          <Button
            variant="contained"
            startIcon={<BluetoothIcon />}
            disabled={busy || !supported}
            onClick={() => run(connect)}
          >
            Connect
          </Button>
        ) : (
          <Button
            variant="outlined"
            startIcon={<BluetoothDisabledIcon />}
            onClick={() => run(disconnect)}
            disabled={busy && linkState !== 'connecting'}
          >
            Disconnect
          </Button>
        )}

        <Chip color={chip.color} label={chip.label} sx={{ ml: 'auto' }} />
      </Stack>

      {!supported && (
        <Alert severity="warning">
          This browser doesn't support Web Bluetooth.
          See{' '}
          <Link href="../software/web-app/#requirements" target="_blank" rel="noopener">
            requirements
          </Link>
          .
        </Alert>
      )}

      {message && <Alert severity={message.severity}>{message.text}</Alert>}
    </>
  )
}
