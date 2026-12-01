import { Alert, Container, Link, Stack } from '@mui/material'

import { isSupported } from './services/robot'
import useAction from './hooks/useAction'
import ConnectionBar from './components/ConnectionBar'
import TelemetryPanel from './components/TelemetryPanel'
import ParametersPanel from './components/ParametersPanel'

export default function App() {
  const connection = useAction()
  const supported = isSupported()

  return (
    <Stack sx={{ height: { md: '100vh' } }}>
      <ConnectionBar action={connection} />
      <Container maxWidth="xl" component={Stack} spacing={3} sx={{ flex: 1, py: 3 }}>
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
        {connection.message && <Alert severity={connection.message.severity}>{connection.message.text}</Alert>}
        <Stack spacing={3} direction={{ xs: 'column', md: 'row' }} sx={{ flex: 1 }}>
          <TelemetryPanel />
          <ParametersPanel />
        </Stack>
      </Container>
    </Stack>
  )
}
