// Register page: shows the step that the registration in this browser has reached.
import { useState } from 'react'
import { NewRegistration } from '../NewRegistration'
import type { Registration } from '../registration'
import { loadRegistration, removeRegistration, saveRegistration } from '../registrationStorage'
import { TransactionStatus } from '../TransactionStatus'
import { WitnessProgress } from '../WitnessProgress'

export function RegisterPage() {
  const [registration, setRegistration] = useState(loadRegistration)

  function update(changed: Registration) {
    saveRegistration(changed)
    setRegistration(changed)
  }

  function remove() {
    removeRegistration()
    setRegistration(null)
  }

  return (
    <>
      <h1>Register a document</h1>
      {registration ? (
        <OngoingRegistration registration={registration} onUpdate={update} onRemove={remove} />
      ) : (
        <NewRegistration onCreated={update} />
      )}
    </>
  )
}

interface OngoingRegistrationProps {
  registration: Registration
  onUpdate: (registration: Registration) => void
  onRemove: () => void
}

function OngoingRegistration({ registration, onUpdate, onRemove }: OngoingRegistrationProps) {
  const { transactionHash } = registration

  function handleStartOver() {
    if (window.confirm('Start over? The witnesses must then sign again.')) {
      onRemove()
    }
  }

  if (transactionHash) {
    const sendAgain = () => onUpdate({ ...registration, transactionHash: undefined })
    return <TransactionStatus {...{ registration, transactionHash }} onSendAgain={sendAgain} onSaved={onRemove} />
  }
  return (
    <>
      <WitnessProgress registration={registration} onSent={(hash) => onUpdate({ ...registration, transactionHash: hash })} />
      <button onClick={handleStartOver}>Start over with another file</button>
    </>
  )
}
