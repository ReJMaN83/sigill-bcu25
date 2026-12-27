// Explains which file to register and why it must be kept unchanged.
export function FileGuidance() {
  return (
    <>
      <p>
        First sign the document on paper, together with your two witnesses. Then scan the signed
        original to a PDF and select that file here. The file never leaves your device.
      </p>
      <div className="notice">
        <strong>Keep the registered file unchanged, preferably in more than one place.</strong>
        <p>The fingerprint belongs to this exact file, not to the paper.</p>
        <ul>
          <li>You can rename, copy or e-mail the file.</li>
          <li>
            Do not open and re-save it, convert it, compress it or replace it with a new scan. It can
            then no longer be verified.
          </li>
        </ul>
      </div>
    </>
  )
}
