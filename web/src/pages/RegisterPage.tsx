// Register page: shows the step that the registration in this browser has reached.
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { isHash } from 'viem'
import { NewRegistration } from '../NewRegistration'
import type { Registration } from '../registration'
import { loadRegistration, removeRegistration, saveRegistration } from '../registrationStorage'
import { TransactionStatus } from '../TransactionStatus'
import { WitnessProgress } from '../WitnessProgress'

export function RegisterPage() {
  const [registration, setRegistration] = useState(loadRegistration)
  const supersedes = useSearchParams()[0].get('supersedes') ?? ''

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
        <NewRegistration supersedes={isHash(supersedes) ? supersedes : undefined} onCreated={update} />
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
  const navigate = useNavigate()

  // Leaves an address with ?supersedes=, because that document has now been replaced.
  function handleSaved() {
    onRemove()
    navigate('/register')
  }

  if (transactionHash) {
    const sendAgain = () => onUpdate({ ...registration, transactionHash: undefined })
    return <TransactionStatus {...{ registration, transactionHash }} onSendAgain={sendAgain} onSaved={handleSaved} />
  }
  return (
    <>
      <WitnessProgress registration={registration} onSent={(hash) => onUpdate({ ...registration, transactionHash: hash })} />
      <StartOverButton onConfirmed={onRemove} />
    </>
  )
}

function StartOverButton({ onConfirmed }: { onConfirmed: () => void }) {
  function handleClick() {
    if (window.confirm('Start over? The witnesses must then sign again.')) {
      onConfirmed()
    }
  }

  return <button onClick={handleClick}>Start over with another file</button>
}
