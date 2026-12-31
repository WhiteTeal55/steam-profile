/* eslint-disable no-bitwise */
import { md5 } from './md5.ts'
import type { SteamIdentity } from './types.ts'

export const STEAM_ID_BASE = 76561197960265728n

const SHORT_CODE_ALPHABET = 'bcdfghjkmnpqrtvw'
const CS2_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CS2_REVERSE: Record<string, bigint> = Object.fromEntries(
  CS2_ALPHABET.split('').map((ch, idx) => [ch, BigInt(idx)]),
)

export type ParsedSteamInput =
  { kind: 'steamid64'; steamId64: string } | { kind: 'vanity'; vanity: string }

function toLittleEndian8(value: bigint): Uint8Array {
  const bytes = new Uint8Array(8)
  let remaining = BigInt.asUintN(64, value)
  for (let i = 0; i < 8; i++) {
    bytes[i] = Number(remaining & 0xffn)
    remaining >>= 8n
  }
  return bytes
}

function fromLittleEndian(bytes: Uint8Array): bigint {
  let result = 0n
  for (let i = bytes.length - 1; i >= 0; i--) {
    result = (result << 8n) | BigInt(bytes[i] ?? 0)
  }
  return result
}

function fromBigEndian(bytes: Uint8Array): bigint {
  let result = 0n
  for (let i = 0; i < bytes.length; i++) {
    result = (result << 8n) | BigInt(bytes[i] ?? 0)
  }
  return result
}

function makeU64(hi: bigint, lo: bigint): bigint {
  return BigInt.asUintN(64, (hi << 32n) | lo)
}

function hashAccountForCs2(steamId: bigint): bigint {
  const accountId = steamId & 0xffffffffn
  const salted = accountId | 0x4353474f00000000n
  const digest = md5(toLittleEndian8(salted))
  return fromLittleEndian(digest.subarray(0, 4))
}

function encodeCs2Base32(input: bigint): string {
  let swapped = fromBigEndian(toLittleEndian8(input))
  let result = ''
  for (let i = 0; i < 13; i++) {
    if (i === 4 || i === 9) {
      result += '-'
    }
    result += CS2_ALPHABET[Number(swapped & 0x1fn)]
    swapped >>= 5n
  }
  return result
}

function decodeCs2Base32(raw: string): bigint | null {
  let text = raw
  let result = 0n
  for (let i = 0; i < 13; i++) {
    if (i === 4 || i === 9) {
      text = text.slice(1)
    }
    const ch = text[0]
    const digit = ch ? CS2_REVERSE[ch] : undefined
    if (digit === undefined) {
      return null
    }
    result |= digit << (5n * BigInt(i))
    text = text.slice(1)
  }
  return fromBigEndian(toLittleEndian8(result))
}

export function encodeCs2FriendCode(steamId64: string): string {
  const initial = BigInt(steamId64)
  const hash = hashAccountForCs2(initial)
  let current = initial
  let packed = 0n

  for (let i = 0; i < 8; i++) {
    const idNibble = current & 0xfn
    current >>= 4n
    const hashBit = (hash >> BigInt(i)) & 1n
    const mixed = (packed << 4n) | idNibble
    packed = makeU64(packed >> 28n, mixed)
    packed = makeU64(packed >> 31n, (mixed << 1n) | hashBit)
  }

  const encoded = encodeCs2Base32(packed)
  return encoded.startsWith('AAAA-') ? encoded.slice(5) : encoded
}

export function decodeCs2FriendCode(raw: string): string | null {
  const normalized = raw.trim().toUpperCase()
  const full = normalized.length === 10 && normalized[5] === '-' ? `AAAA-${normalized}` : normalized
  if (full.length !== 15 || full[4] !== '-' || full[10] !== '-') {
    return null
  }
  let val = decodeCs2Base32(full)
  if (val === null) {
    return null
  }
  let accountId = 0n
  for (let i = 0; i < 8; i++) {
    val >>= 1n
    const idNibble = val & 0xfn
    val >>= 4n
    accountId = (accountId << 4n) | idNibble
  }
  if (accountId === 0n) {
    return null
  }
  return (STEAM_ID_BASE + accountId).toString()
}

export function encodeShortCode(accountId: bigint): string {
  const value = Number(accountId & 0xffffffffn)
  const bytes = [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff]
  const raw = bytes
    .map(b => SHORT_CODE_ALPHABET.charAt(b >> 4) + SHORT_CODE_ALPHABET.charAt(b & 0xf))
    .join('')
  const trimmed = raw.replace(/^b+/, '') || 'b'
  if (trimmed.length <= 4) {
    return trimmed
  }
  return `${trimmed.slice(0, -4)}-${trimmed.slice(-4)}`
}

export function decodeShortCode(raw: string): bigint | null {
  const clean = raw.replace(/-/g, '').toLowerCase()
  if (clean.length < 1 || clean.length > 8) {
    return null
  }
  let accountId = 0n
  for (const ch of clean) {
    const idx = SHORT_CODE_ALPHABET.indexOf(ch)
    if (idx === -1) {
      return null
    }
    accountId = (accountId << 4n) | BigInt(idx)
  }
  return accountId > 0n ? accountId : null
}

export function isValidSteamId64(value: string): boolean {
  if (!/^\d{17}$/.test(value)) {
    return false
  }
  try {
    const id = BigInt(value)
    return id > STEAM_ID_BASE && id < STEAM_ID_BASE + 0x100000000n
  } catch {
    return false
  }
}

export function buildSteamIdentity(steamId64: string, vanityUrl: string | null): SteamIdentity {
  const id = BigInt(steamId64)
  const accountId = id - STEAM_ID_BASE
  const y = accountId & 1n
  const z = accountId >> 1n
  const shortCode = encodeShortCode(accountId)

  return {
    profileUrl: `https://steamcommunity.com/profiles/${steamId64}`,
    vanityUrl,
    accountId: accountId.toString(),
    steamId64,
    steam2Id: `STEAM_1:${y}:${z}`,
    steam3Id: `[U:1:${accountId}]`,
    shortUrl: `https://s.team/p/${shortCode}`,
    cs2FriendCode: encodeCs2FriendCode(steamId64),
    steam3Hex: `steam:${id.toString(16)}`,
  }
}

export function parseSteamInput(rawInput: string): ParsedSteamInput | null {
  const input = rawInput.trim()
  if (!input) {
    return null
  }

  const profileUrlMatch = input.match(/steamcommunity\.com\/profiles\/(\d{17})/i)
  if (profileUrlMatch?.[1] && isValidSteamId64(profileUrlMatch[1])) {
    return { kind: 'steamid64', steamId64: profileUrlMatch[1] }
  }

  const vanityUrlMatch = input.match(/steamcommunity\.com\/id\/([a-zA-Z0-9_-]+)/i)
  if (vanityUrlMatch?.[1]) {
    return { kind: 'vanity', vanity: vanityUrlMatch[1] }
  }

  const shortUrlMatch = input.match(/s\.team\/p\/([bcdfghjkmnpqrtvw-]+)/i)
  if (shortUrlMatch?.[1]) {
    const accountId = decodeShortCode(shortUrlMatch[1])
    if (accountId !== null) {
      return { kind: 'steamid64', steamId64: (STEAM_ID_BASE + accountId).toString() }
    }
    return null
  }

  if (isValidSteamId64(input)) {
    return { kind: 'steamid64', steamId64: input }
  }

  const steam2Match = input.match(/^STEAM_[0-5]:([01]):(\d+)$/i)
  if (steam2Match?.[1] && steam2Match[2]) {
    const accountId = (BigInt(steam2Match[2]) << 1n) | BigInt(steam2Match[1])
    return { kind: 'steamid64', steamId64: (STEAM_ID_BASE + accountId).toString() }
  }

  const steam3Match = input.match(/^\[?U:1:(\d+)\]?$/i)
  if (steam3Match?.[1]) {
    const accountId = BigInt(steam3Match[1])
    if (accountId > 0n && accountId < 0x100000000n) {
      return { kind: 'steamid64', steamId64: (STEAM_ID_BASE + accountId).toString() }
    }
    return null
  }

  const hexMatch = input.match(/^steam:([0-9a-f]+)$/i)
  if (hexMatch?.[1]) {
    const id = BigInt(`0x${hexMatch[1]}`)
    const str = id.toString()
    return isValidSteamId64(str) ? { kind: 'steamid64', steamId64: str } : null
  }

  if (/^[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{4}$/i.test(input)) {
    const decoded = decodeCs2FriendCode(input)
    if (decoded && isValidSteamId64(decoded)) {
      return { kind: 'steamid64', steamId64: decoded }
    }
  }

  if (/^\d{1,10}$/.test(input)) {
    const accountId = BigInt(input)
    if (accountId > 0n && accountId < 0x100000000n) {
      return { kind: 'steamid64', steamId64: (STEAM_ID_BASE + accountId).toString() }
    }
  }

  if (/^[a-zA-Z0-9_-]{2,64}$/.test(input)) {
    return { kind: 'vanity', vanity: input }
  }

  return null
}

export function resolveProfilePathInput(rawPath: string): string {
  const trimmed = rawPath.replace(/^\/+|\/+$/g, '')
  if (!trimmed) {
    return ''
  }
  const [firstSegment = '', secondSegment] = trimmed
    .split('/')
    .map(part => decodeURIComponent(part))
  const first = firstSegment.toLowerCase()
  if (secondSegment !== undefined && first === 'id') {
    return `https://steamcommunity.com/id/${encodeURIComponent(secondSegment)}`
  }
  if (secondSegment !== undefined && (first === 'profiles' || first === 'calculator')) {
    return secondSegment
  }
  return firstSegment
}
