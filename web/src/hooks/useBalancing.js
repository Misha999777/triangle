import { useState, useEffect } from 'react'

import { onSamples, onState } from '../services/robot'

export default function useBalancing() {
  const [balancing, setBalancing] = useState(false)

  useEffect(() => {
    const unsubscribeSamples = onSamples(samples => setBalancing(samples.at(-1).balancing))
    const unsubscribeState = onState(() => setBalancing(false))

    return () => {
      unsubscribeSamples()
      unsubscribeState()
    }
  }, [])

  return balancing
}
