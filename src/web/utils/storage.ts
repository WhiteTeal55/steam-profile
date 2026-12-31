const STEAM_API_KEY_STORAGE = 'steam_profile_api_key'
const AUTO_REFRESH_STORAGE = 'steam_profile_auto_refresh'

function readItem(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeItem(key: string, value: string): boolean {
  try {
    if (value) {
      window.localStorage.setItem(key, value)
    } else {
      window.localStorage.removeItem(key)
    }
    return true
  } catch {
    return false
  }
}

export function readSteamApiKey(): string {
  return readItem(STEAM_API_KEY_STORAGE)?.trim() ?? ''
}

export function writeSteamApiKey(apiKey: string): boolean {
  return writeItem(STEAM_API_KEY_STORAGE, apiKey.trim())
}

export function readAutoRefreshEnabled(): boolean {
  return readItem(AUTO_REFRESH_STORAGE) === '1'
}

export function writeAutoRefreshEnabled(enabled: boolean): void {
  writeItem(AUTO_REFRESH_STORAGE, enabled ? '1' : '')
}
