import { CssBaseline, Stack, ThemeProvider, createTheme } from '@mui/material'

import ConnectionBar from './components/ConnectionBar'
import TelemetryPanel from './components/TelemetryPanel'
import ParametersPanel from './components/ParametersPanel'

const theme = createTheme({ colorSchemes: { dark: true } })

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Stack spacing={1.5} sx={{ p: 1.5, height: { md: '100vh' } }}>
        <ConnectionBar />
        <Stack spacing={1.5} direction={{ xs: 'column', md: 'row' }} sx={{ flex: 1 }}>
          <TelemetryPanel />
          <ParametersPanel />
        </Stack>
      </Stack>
    </ThemeProvider>
  )
}
