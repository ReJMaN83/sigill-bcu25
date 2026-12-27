// What the API needs from its storage. The API depends on this, not on Redis.
export interface Storage {
  // Returns false, and changes nothing, if the key already has a value.
  // expiresAt is the time in seconds when the value is deleted.
  saveIfAbsent(key: string, value: object, expiresAt: number): Promise<boolean>
  read<T>(key: string): Promise<T | null>
}
