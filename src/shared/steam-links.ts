import type { SteamLink } from './types.ts'

export function buildSteamLinks(steamId64: string): SteamLink[] {
  const communityBase = `https://steamcommunity.com/profiles/${steamId64}`
  return [
    { label: '好友', url: `${communityBase}/friends` },
    { label: '组', url: `${communityBase}/groups` },
    { label: '徽章', url: `${communityBase}/badges` },
    { label: '库存', url: `${communityBase}/inventory` },
    { label: '愿望单', url: `https://store.steampowered.com/wishlist/profiles/${steamId64}` },
    { label: '点数商店物品', url: `https://store.steampowered.com/points/profile/${steamId64}` },
    { label: '评测', url: `${communityBase}/recommended` },
    { label: '截图', url: `${communityBase}/screenshots` },
    { label: '发帖记录', url: `${communityBase}/posthistory` },
    { label: '曾用名', url: `${communityBase}/namehistory` },
    { label: 'SteamDB', url: `https://steamdb.info/calculator/${steamId64}` },
    { label: 'SteamID.uk', url: `https://steamid.uk/profile/${steamId64}` },
  ]
}
