// A button that runs an action, shows that it is working and explains what went wrong.
import { useState } from 'react'
import { explainError } from './explainError'

interface ActionButtonProps {
  label: string
  busyLabel: string
  disabled?: boolean
  action: () => Promise<unknown>
}

export function ActionButton({ label, busyLabel, disabled, action }: ActionButtonProps) {
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleClick() {
    setIsBusy(true)
    setError('')
    try {
      await action()
    } catch (actionError) {
      setError(explainError(actionError))
    }
    setIsBusy(false)
  }

  return (
    <>
      <button disabled={disabled || isBusy} onClick={handleClick}>{isBusy ? busyLabel : label}</button>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
