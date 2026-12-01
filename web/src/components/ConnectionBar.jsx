import { AppBar, Button, Chip, Container, Stack, Toolbar, Typography } from '@mui/material'
import BluetoothIcon from '@mui/icons-material/BluetoothOutlined'
import BluetoothDisabledIcon from '@mui/icons-material/BluetoothDisabledOutlined'

import { connect, disconnect, isSupported } from '../services/robot'
import useLinkState from '../hooks/useLinkState'

const STATE_CHIPS = {
  disconnected: { color: 'default', label: 'Disconnected' },
  connecting: { color: 'warning', label: 'Connecting…' },
  connected: { color: 'success', label: 'Connected' },
  reconnecting: { color: 'warning', label: 'Reconnecting…' },
}

export default function ConnectionBar({ action }) {
  const linkState = useLinkState()
  const { busy, run } = action

  const supported = isSupported()
  const chip = STATE_CHIPS[linkState]

  return (
    <AppBar position="sticky" color="inherit" elevation={1}>
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <Typography variant="h6" component="h1">
            Triangle
          </Typography>

          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', ml: 'auto' }}>
            <Chip color={chip.color} label={chip.label} />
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
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  )
}
