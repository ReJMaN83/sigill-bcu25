// Register page: starts a new registration or shows the ongoing one.
import { useState } from 'react'
import { NewRegistration } from '../NewRegistration'
import type { Registration } from '../registration'
import { WitnessProgress } from '../WitnessProgress'

export function RegisterPage() {
  const [registration, setRegistration] = useState<Registration | null>(null)

  return (
    <>
      <h1>Register a document</h1>
      {registration ? (
        <WitnessProgress registration={registration} />
      ) : (
        <NewRegistration onCreated={setRegistration} />
      )}
    </>
  )
}
