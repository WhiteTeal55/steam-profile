export type SectionStatus = 'ok' | 'private' | 'unavailable'

export interface SteamIdentity {
  profileUrl: string
  vanityUrl: string | null
  accountId: string
  steamId64: string
  steam2Id: string
  steam3Id: string
  shortUrl: string
  cs2FriendCode: string
  steam3Hex: string
}

export interface SteamLink {
  label: string
  url: string
}

export interface BadgeInfo {
  xp: number | null
  iconUrl: string
  title: string
  description: string
}

export interface YearsOfServiceBadge extends BadgeInfo {
  years: number
}

export interface GameCollectorBadge extends BadgeInfo {
  tier: string
}

export interface AvatarFrame {
  imageUrl: string
  name: string
}

export interface ProfileBackground {
  imageUrl: string | null
  movieWebmUrl: string | null
  movieMp4Url: string | null
  name: string
}

export interface ProfileSummary {
  status: SectionStatus
  personaName: string | null
  avatarUrl: string | null
  avatarFrame: AvatarFrame | null
  profileBackground: ProfileBackground | null
  personaState: number | null
  gameId: string | null
  gameExtraInfo: string | null
  lastLogoff: number | null
  timeCreated: number | null
  level: number | null
  xp: number | null
  yearsBadge: YearsOfServiceBadge | null
  communityAmbassadorBadge: BadgeInfo | null
  gameCollectorBadge: GameCollectorBadge | null
  errorMessage?: string
}

export interface BansInfo {
  status: SectionStatus
  vacBanned: boolean
  numberOfVacBans: number
  numberOfGameBans: number
  daysSinceLastBan: number
  communityBanned: boolean
  economyBan: string
  errorMessage?: string
}

export interface RecentGame {
  appId: number
  name: string
  playtimeForeverMinutes: number
  playtime2WeeksMinutes: number
  headerUrl: string
  iconUrl: string | null
  storeUrl: string
}

export interface GamesSummary {
  status: SectionStatus
  recentCount: number
  recentMinutes: number
  topRecentGame: RecentGame | null
  games: RecentGame[]
  errorMessage?: string
}

export interface ProfileViewModel {
  fetchedAt: number
  apiKeyMissing: boolean
  warnings: string[]
  identity: SteamIdentity
  links: SteamLink[]
  profile: ProfileSummary
  bans: BansInfo
  games: GamesSummary
}
