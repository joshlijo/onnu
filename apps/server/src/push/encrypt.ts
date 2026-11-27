// D69: one aes128gcm record (RFC 8188) with the Web Push key derivation of RFC 8291.
const SALT_BYTES = 16
const RECORD_SIZE = 4096
const KEY_BITS = 256
const CEK_BITS = 128
const NONCE_BITS = 96
// RFC 8188: the last (and here only) record ends with this delimiter.
const LAST_RECORD_DELIMITER = 2
const ECDH_P256 = { name: "ECDH", namedCurve: "P-256" } as const

type Subscriber = { p256dh: Uint8Array; auth: Uint8Array }
type Sender = { salt: Uint8Array; keyPair: CryptoKeyPair }

const text = (value: string) => new TextEncoder().encode(value)

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((total, part) => total + part.length, 0))
  let offset = 0
  for (const part of parts) {
    out.set(part, offset)
    offset += part.length
  }
  return out
}

async function hkdf(
  secret: Uint8Array,
  salt: Uint8Array,
  info: Uint8Array,
  bits: number
): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveBits"])
  const derived = await crypto.subtle.deriveBits(
    { name: "HKDF", hash: "SHA-256", salt, info },
    key,
    bits
  )
  return new Uint8Array(derived)
}

async function freshSender(): Promise<Sender> {
  const keyPair = await crypto.subtle.generateKey(ECDH_P256, true, ["deriveBits"])
  if (!("privateKey" in keyPair)) throw new Error("ECDH gave no key pair")
  return { salt: crypto.getRandomValues(new Uint8Array(SALT_BYTES)), keyPair }
}

async function rawPublicKey(key: CryptoKey): Promise<Uint8Array> {
  const raw = await crypto.subtle.exportKey("raw", key)
  if (!(raw instanceof ArrayBuffer)) throw new Error("expected raw key bytes")
  return new Uint8Array(raw)
}

// The header: salt, record size, key id length, then the sender's public key as the key id.
function header(salt: Uint8Array, senderPublic: Uint8Array): Uint8Array {
  const sizes = new Uint8Array(5)
  new DataView(sizes.buffer).setUint32(0, RECORD_SIZE)
  sizes[4] = senderPublic.length
  return concat(salt, sizes, senderPublic)
}

// `sender` exists for the RFC 8291 test vector only; a real push gets a fresh salt and key.
export async function encryptPayload(
  plaintext: Uint8Array,
  subscriber: Subscriber,
  sender?: Sender
): Promise<Uint8Array> {
  const { salt, keyPair } = sender ?? (await freshSender())
  const senderPublic = await rawPublicKey(keyPair.publicKey)
  const uaKey = await crypto.subtle.importKey("raw", subscriber.p256dh, ECDH_P256, false, [])
  // The Workers types call this field $public; the runtime reads "public". A typed variable
  // (not a literal) passes the runtime's name without a cast.
  const ecdh: { name: string; public: CryptoKey } = { name: "ECDH", public: uaKey }
  const ecdhSecret = new Uint8Array(
    await crypto.subtle.deriveBits(ecdh, keyPair.privateKey, KEY_BITS)
  )
  const keyInfo = concat(text("WebPush: info\0"), subscriber.p256dh, senderPublic)
  const ikm = await hkdf(ecdhSecret, subscriber.auth, keyInfo, KEY_BITS)
  const cek = await hkdf(ikm, salt, text("Content-Encoding: aes128gcm\0"), CEK_BITS)
  const nonce = await hkdf(ikm, salt, text("Content-Encoding: nonce\0"), NONCE_BITS)
  const aesKey = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"])
  const record = concat(plaintext, new Uint8Array([LAST_RECORD_DELIMITER]))
  const sealed = await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aesKey, record)
  return concat(header(salt, senderPublic), new Uint8Array(sealed))
}
