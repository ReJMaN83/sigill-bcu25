// Login and logout, and which wallet address the user signs with.
import { usePrivy } from '@privy-io/react-auth'
import { useConnection } from 'wagmi'
import { NetworkWarning } from './NetworkWarning'

export function LoginPanel() {
  const { ready, authenticated, login, logout } = usePrivy()
  const { address } = useConnection()

  if (!ready) {
    return <p>Loading login…</p>
  }

  if (!authenticated) {
    return (
      <section>
        <p>Log in with Google, e-mail or your own wallet to continue.</p>
        <button onClick={() => login()}>Log in</button>
      </section>
    )
  }

  return (
    <section>
      <p>Logged in. Your wallet address: <code>{address ?? 'loading…'}</code></p>
      <button onClick={() => logout()}>Log out</button>
      <NetworkWarning />
    </section>
  )
}
