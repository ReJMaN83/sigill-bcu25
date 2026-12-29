// The user guide: how to register, attest, verify, replace and revoke.
export function GuidePage() {
  return (
    <>
      <h1>User guide</h1>
      <RegisterGuide />
      <KeepFileGuide />
      <WitnessGuide />
      <VerifyGuide />
      <ChangeGuide />
    </>
  )
}

function RegisterGuide() {
  return (
    <>
      <h2>Register a document</h2>
      <ol>
        <li>Sign the document on paper together with your two witnesses, and scan the signed original to a PDF.</li>
        <li>Log in on the register page with Google, e-mail or your own wallet, and select the file.</li>
        <li>Send the link to your two witnesses and wait until both have signed. Register within 23 hours.</li>
        <li>Register the document. Your wallet pays a small network fee, so it needs some ETH on Base Sepolia.</li>
        <li>Print the certificate and attach it to the paper original. Without its salt, nobody can verify the file.</li>
      </ol>
      <p className="notice">A registration does not create or replace a valid will. The paper original is still needed.</p>
    </>
  )
}

function KeepFileGuide() {
  return (
    <>
      <h2>Keep the file unchanged</h2>
      <p>
        Keep the registered file in more than one place. You can rename, copy or e-mail it. If you open and
        re-save it, convert it, compress it or scan the paper again, the new file can no longer be verified.
      </p>
    </>
  )
}

function WitnessGuide() {
  return (
    <>
      <h2>Attest as a witness</h2>
      <p>
        Open the link from the testator on your own device and compare the values with the testator&apos;s
        screen. Log in and sign. It is free, and you do not need a wallet of your own.
      </p>
    </>
  )
}

function VerifyGuide() {
  return (
    <>
      <h2>Verify a document</h2>
      <p>
        Scan the QR code on the certificate, or open the verify page and enter the salt. Then select the
        registered file. You do not need to log in. The answer is one of these:
      </p>
      <ul>
        <li>Active: the file is registered and unaltered.</li>
        <li>Superseded: the file has been replaced by a newer document.</li>
        <li>Revoked: the owner has withdrawn the document.</li>
        <li>Not found: often the file has been re-saved or the salt is wrong. It does not prove tampering.</li>
      </ul>
    </>
  )
}

function ChangeGuide() {
  return (
    <>
      <h2>Replace or revoke a document</h2>
      <p>
        Verify the document and log in with the wallet that registered it. You can then replace it with a new
        document, which needs two new witness signatures, or revoke it. Neither can be undone.
      </p>
    </>
  )
}
