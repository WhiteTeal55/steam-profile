import { buildSteamLinks } from './steam-links.ts'
import { buildSteamIdentity, parseSteamInput } from './steam-id.ts'
import type {
  BadgeInfo,
  BansInfo,
  GameCollectorBadge,
  GamesSummary,
  ProfileSummary,
  ProfileViewModel,
  RecentGame,
  YearsOfServiceBadge,
} from './types.ts'

export interface ApiResult<T = unknown> {
  status: number
  body: T
}

interface ResolveVanityResponse {
  response?: {
    success?: number
    steamid?: string
    message?: string
  }
}

interface PlayerSummariesResponse {
  response?: {
    players?: Array<{
      steamid?: string
      personaname?: string
      avatarfull?: string
      avatarmedium?: string
      profileurl?: string
      personastate?: number
      gameid?: string
      gameextrainfo?: string
      lastlogoff?: number
      timecreated?: number
    }>
  }
}

interface BadgesResponse {
  response?: {
    player_level?: number
    player_xp?: number
    badges?: Array<{
      badgeid?: number
      level?: number
      completion_time?: number
      xp?: number
    }>
  }
}

interface PlayerBansResponse {
  players?: Array<{
    VACBanned?: boolean
    NumberOfVACBans?: number
    NumberOfGameBans?: number
    DaysSinceLastBan?: number
    CommunityBanned?: boolean
    EconomyBan?: string
  }>
}

interface RecentlyPlayedGamesResponse {
  response?: {
    total_count?: number
    games?: Array<{
      appid: number
      name?: string
      playtime_forever?: number
      playtime_2weeks?: number
      img_icon_url?: string
    }>
  }
}

interface ProfileItemsEquippedResponse {
  response?: {
    profile_background?: {
      image_large?: string
      movie_webm?: string
      movie_mp4?: string
      name?: string
      item_title?: string
    }
    avatar_frame?: {
      image_small?: string
      image_large?: string
      name?: string
      item_title?: string
    }
  }
}

interface StoreBrowseItemsResponse {
  response?: {
    store_items?: Array<{
      appid?: number
      name?: string
      assets?: {
        asset_url_format?: string
        header?: string
      }
    }>
  }
}

const STEAM_API_BASE = 'https://api.steampowered.com'
const STEAM_BADGES_CDN = 'https://community.fastly.steamstatic.com/public/images/badges'
const STEAM_SHARED_FASTLY = 'https://shared.fastly.steamstatic.com'
const STEAM_CDN_FASTLY = 'https://cdn.fastly.steamstatic.com'
const STEAM_AVATARS_FASTLY = 'https://avatars.fastly.steamstatic.com'
const MAX_YEARS_BADGE_ASSET = 23
const MAX_COLLECTOR_BADGE_ASSET = 40_000
const MAX_RECENT_GAMES_LIST = 10
const STEAM_API_LANG = 'schinese'
const API_TIMEOUT_MS = 10_000

function toFastlyAvatarUrl(rawUrl?: string): string | null {
  if (!rawUrl) {
    return null
  }
  return rawUrl
    .replace(
      /^https?:\/\/avatars(?:\.(?:akamai|cloudflare|fastly))?\.steamstatic\.com\//i,
      `${STEAM_AVATARS_FASTLY}/`,
    )
    .replace(
      /^https?:\/\/steamcdn-a\.akamaihd\.net\/steamcommunity\/public\/images\/avatars\//i,
      `${STEAM_AVATARS_FASTLY}/`,
    )
}

function toCommunityAssetUrl(relativePath?: string): string | null {
  if (!relativePath) {
    return null
  }
  return `${STEAM_SHARED_FASTLY}/community_assets/images/${relativePath.replace(/^\/+/, '')}`
}

async function fetchJson<T>(url: string, timeoutMs = API_TIMEOUT_MS): Promise<T> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${response.statusText}`)
  }
  return (await response.json()) as T
}

function extractVanityUrl(profileUrl?: string): string | null {
  if (!profileUrl) {
    return null
  }
  const match = profileUrl.match(/steamcommunity\.com\/id\/([^/]+)\/?/i)
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

function formatGameCollectorTier(count: number): { tier: string; tierValue: number } {
  const thresholds = [1, 5, 10, 25, 50, 100, 250, 500]
  if (count >= 1000) {
    const bucket = Math.floor(count / 1000) * 1000
    return {
      tier: `${bucket.toLocaleString('en-US')}+`,
      tierValue: Math.min(bucket, MAX_COLLECTOR_BADGE_ASSET),
    }
  }
  let matched = 1
  for (const threshold of thresholds) {
    if (count >= threshold) {
      matched = threshold
    }
  }
  return {
    tier: `${matched}+`,
    tierValue: matched,
  }
}

const GAME_COLLECTOR_TITLES: Record<number, string> = {
  1: '人生第一次喜+1',
  5: '谨慎的收藏家',
  10: '消费达人',
  25: '眼尖的囤积者',
  50: '收藏代理人',
  100: '牛逼闪闪的玩家',
  250: '游戏技师',
  500: '收购总监',
  1000: '游戏产业的守护者',
}

function formatUtcMemberDate(unixSeconds: number): string {
  const date = new Date(unixSeconds * 1000)
  return `${date.getUTCFullYear()} 年 ${date.getUTCMonth() + 1} 月 ${date.getUTCDate()} 日`
}

function buildYearsOfServiceBadge(
  years: number,
  xp: number | null,
  memberSinceUnix: number | null,
): YearsOfServiceBadge {
  const assetYears = Math.min(Math.max(Math.floor(years), 1), MAX_YEARS_BADGE_ASSET)
  return {
    years,
    xp,
    iconUrl: `${STEAM_BADGES_CDN}/02_years/steamyears${assetYears}_80.png`,
    title: '帐户服务年资',
    description: memberSinceUnix
      ? `自${formatUtcMemberDate(memberSinceUnix)}以来的成员。`
      : `已在 Steam 注册 ${years} 年。`,
  }
}

function buildGameCollectorBadge(level: number, xp: number | null): GameCollectorBadge {
  const { tier, tierValue } = formatGameCollectorTier(level)
  return {
    tier,
    xp,
    iconUrl: `${STEAM_BADGES_CDN}/13_gamecollector/${tierValue}_80.png`,
    title: GAME_COLLECTOR_TITLES[tierValue] ?? `${tier} 游戏收藏家`,
    description: `库中有 ${level.toLocaleString('en-US')} 款游戏`,
  }
}

const COMMUNITY_BADGE_TIERS: Record<
  1 | 2 | 3,
  { icon: string; title: string; description: string }
> = {
  1: {
    icon: 'community02_80.png',
    title: '社区支柱',
    description: '完成 Steam 社区中的部分基础任务。',
  },
  2: {
    icon: 'community03_80.png',
    title: '社区大使',
    description: '完成 Steam 社区中的大部分任务。',
  },
  3: {
    icon: 'communityleader_80.png',
    title: '社区领袖',
    description: '完成 Steam 社区中的绝大部分任务。',
  },
}

function buildCommunityAmbassadorBadge(level: number, xp: number | null): BadgeInfo {
  const tierKey = Math.min(Math.max(Math.floor(level), 1), 3) as 1 | 2 | 3
  const { icon, title, description } = COMMUNITY_BADGE_TIERS[tierKey]
  return {
    xp,
    iconUrl: `${STEAM_BADGES_CDN}/01_community/${icon}`,
    title,
    description,
  }
}

function toRecentGame(
  raw: NonNullable<NonNullable<RecentlyPlayedGamesResponse['response']>['games']>[number],
): RecentGame {
  const appId = raw.appid
  const imgIconUrl = raw.img_icon_url ?? ''
  return {
    appId,
    name: raw.name?.trim() || `App ${appId}`,
    playtimeForeverMinutes: raw.playtime_forever ?? 0,
    playtime2WeeksMinutes: raw.playtime_2weeks ?? 0,
    headerUrl: `${STEAM_SHARED_FASTLY}/store_item_assets/steam/apps/${appId}/header.jpg`,
    iconUrl: imgIconUrl
      ? `${STEAM_CDN_FASTLY}/steamcommunity/public/images/apps/${appId}/${imgIconUrl}.jpg`
      : null,
    storeUrl: `https://store.steampowered.com/app/${appId}`,
  }
}

type BadgeRow = NonNullable<NonNullable<BadgesResponse['response']>['badges']>[number]

function findPositiveBadge(
  badges: BadgeRow[],
  badgeId: number,
): { level: number; xp: number | null; completionTime: number | null } | null {
  const badge = badges.find(item => item.badgeid === badgeId)
  if (!badge || typeof badge.level !== 'number' || badge.level <= 0) {
    return null
  }
  return {
    level: badge.level,
    xp: typeof badge.xp === 'number' ? badge.xp : null,
    completionTime: typeof badge.completion_time === 'number' ? badge.completion_time : null,
  }
}

function emptyProfileSummary(errorMessage?: string): ProfileSummary {
  return {
    status: 'unavailable',
    personaName: null,
    avatarUrl: null,
    avatarFrame: null,
    profileBackground: null,
    personaState: null,
    gameId: null,
    gameExtraInfo: null,
    lastLogoff: null,
    timeCreated: null,
    level: null,
    xp: null,
    yearsBadge: null,
    communityAmbassadorBadge: null,
    gameCollectorBadge: null,
    errorMessage,
  }
}

function emptyGamesSummary(status: GamesSummary['status'], errorMessage?: string): GamesSummary {
  return {
    status,
    recentCount: 0,
    recentMinutes: 0,
    topRecentGame: null,
    games: [],
    errorMessage,
  }
}

async function enrichRecentGamesFromStore(games: RecentGame[]): Promise<void> {
  if (games.length === 0) {
    return
  }
  const inputJson = JSON.stringify({
    ids: games.map(game => ({ appid: game.appId })),
    context: { language: STEAM_API_LANG, country_code: 'US' },
    data_request: { include_assets: true },
  })
  const url = `${STEAM_API_BASE}/IStoreBrowseService/GetItems/v1/?input_json=${encodeURIComponent(inputJson)}`
  const payload = await fetchJson<StoreBrowseItemsResponse>(url)
  const items = payload.response?.store_items ?? []
  const byAppId = new Map<number, (typeof items)[number]>()
  for (const item of items) {
    if (typeof item.appid === 'number') {
      byAppId.set(item.appid, item)
    }
  }
  for (const game of games) {
    const item = byAppId.get(game.appId)
    if (!item) {
      continue
    }
    const trimmedName = item.name?.trim()
    if (trimmedName) {
      game.name = trimmedName
    }
    const format = item.assets?.asset_url_format
    const header = item.assets?.header
    if (format && header) {
      // eslint-disable-next-line no-template-curly-in-string
      const relative = format.replace('${FILENAME}', header).replace(/^\/+/, '')
      game.headerUrl = `${STEAM_SHARED_FASTLY}/store_item_assets/${relative}`
    }
  }
}

function emptyBansInfo(errorMessage?: string): BansInfo {
  return {
    status: 'unavailable',
    vacBanned: false,
    numberOfVacBans: 0,
    numberOfGameBans: 0,
    daysSinceLastBan: 0,
    communityBanned: false,
    economyBan: 'unknown',
    errorMessage,
  }
}

function errorMessageOf(reason: unknown): string {
  return reason instanceof Error ? reason.message : String(reason)
}

export async function handleProfileApi(rawQuery: string, rawApiKey?: string): Promise<ApiResult> {
  const inputText = rawQuery.trim()
  if (!inputText) {
    return {
      status: 400,
      body: {
        error: '请输入 SteamID64、Vanity URL 或个人主页链接。',
      },
    }
  }

  const parsed = parseSteamInput(inputText)
  if (!parsed) {
    return {
      status: 400,
      body: { error: `无法识别的 Steam 标识：${inputText}` },
    }
  }

  const apiKey = rawApiKey?.trim() ?? ''
  const warnings: string[] = []
  let steamId64: string
  let knownVanity: string | null = parsed.kind === 'vanity' ? parsed.vanity : null

  if (parsed.kind === 'vanity') {
    if (!apiKey) {
      return {
        status: 400,
        body: { error: '解析自定义 URL（Vanity URL）需要先点击右上角「API 密钥」完成配置。' },
      }
    }
    try {
      const vanityUrl = `${STEAM_API_BASE}/ISteamUser/ResolveVanityURL/v1/?key=${encodeURIComponent(apiKey)}&vanityurl=${encodeURIComponent(parsed.vanity)}`
      const resolved = await fetchJson<ResolveVanityResponse>(vanityUrl)
      if (resolved.response?.success !== 1 || !resolved.response.steamid) {
        return {
          status: 404,
          body: { error: `未找到自定义 URL 对应的 Steam 账号：${parsed.vanity}` },
        }
      }
      steamId64 = resolved.response.steamid
    } catch (error) {
      return {
        status: 502,
        body: { error: `调用 ResolveVanityURL 失败：${errorMessageOf(error)}` },
      }
    }
  } else {
    steamId64 = parsed.steamId64
  }

  if (!apiKey) {
    warnings.push(
      '尚未配置 Steam Web API 密钥，当前仅展示可本地计算的 ID 与外链；点击右上角「API 密钥」配置后即可拉取实时数据。',
    )
    const viewModel: ProfileViewModel = {
      fetchedAt: Date.now(),
      apiKeyMissing: true,
      warnings,
      identity: buildSteamIdentity(steamId64, knownVanity),
      links: buildSteamLinks(steamId64),
      profile: emptyProfileSummary('未配置 API 密钥'),
      bans: emptyBansInfo('未配置 API 密钥'),
      games: emptyGamesSummary('unavailable', '未配置 API 密钥'),
    }
    return { status: 200, body: viewModel }
  }

  const keyParam = encodeURIComponent(apiKey)
  const idParam = encodeURIComponent(steamId64)

  const [summaryResult, badgesResult, equippedResult, bansResult, gamesResult] =
    await Promise.allSettled([
      fetchJson<PlayerSummariesResponse>(
        `${STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v2/?key=${keyParam}&steamids=${idParam}`,
      ),
      fetchJson<BadgesResponse>(
        `${STEAM_API_BASE}/IPlayerService/GetBadges/v1/?key=${keyParam}&steamid=${idParam}`,
      ),
      fetchJson<ProfileItemsEquippedResponse>(
        `${STEAM_API_BASE}/IPlayerService/GetProfileItemsEquipped/v1/?key=${keyParam}&steamid=${idParam}&language=${STEAM_API_LANG}`,
      ),
      fetchJson<PlayerBansResponse>(
        `${STEAM_API_BASE}/ISteamUser/GetPlayerBans/v1/?key=${keyParam}&steamids=${idParam}`,
      ),
      fetchJson<RecentlyPlayedGamesResponse>(
        `${STEAM_API_BASE}/IPlayerService/GetRecentlyPlayedGames/v1/?key=${keyParam}&steamid=${idParam}&count=${MAX_RECENT_GAMES_LIST}`,
      ),
    ])

  let profile: ProfileSummary
  if (summaryResult.status === 'fulfilled') {
    const player = summaryResult.value.response?.players?.[0]
    if (!player) {
      profile = emptyProfileSummary('GetPlayerSummaries 未返回该账号')
      warnings.push('未获取到基础资料，请确认 SteamID 是否存在。')
    } else {
      knownVanity = extractVanityUrl(player.profileurl) ?? knownVanity
      profile = {
        ...emptyProfileSummary(),
        status: 'ok',
        personaName: player.personaname ?? null,
        avatarUrl: toFastlyAvatarUrl(player.avatarfull ?? player.avatarmedium),
        personaState: typeof player.personastate === 'number' ? player.personastate : null,
        gameId: player.gameid ?? null,
        gameExtraInfo: player.gameextrainfo?.trim() || null,
        lastLogoff: typeof player.lastlogoff === 'number' ? player.lastlogoff : null,
        timeCreated: player.timecreated ?? null,
      }
    }
  } else {
    const message = errorMessageOf(summaryResult.reason)
    warnings.push(`基础资料拉取失败：${message}`)
    profile = emptyProfileSummary(message)
  }

  if (equippedResult.status === 'fulfilled') {
    const rawFrame = equippedResult.value.response?.avatar_frame
    const frameUrl = toCommunityAssetUrl(rawFrame?.image_small ?? rawFrame?.image_large)
    if (frameUrl) {
      profile.avatarFrame = {
        imageUrl: frameUrl,
        name: rawFrame?.item_title || rawFrame?.name || '头像框',
      }
    }

    const rawBg = equippedResult.value.response?.profile_background
    const bgImageUrl = toCommunityAssetUrl(rawBg?.image_large)
    const bgWebmUrl = toCommunityAssetUrl(rawBg?.movie_webm)
    const bgMp4Url = toCommunityAssetUrl(rawBg?.movie_mp4)
    if (bgImageUrl || bgWebmUrl || bgMp4Url) {
      profile.profileBackground = {
        imageUrl: bgImageUrl,
        movieWebmUrl: bgWebmUrl,
        movieMp4Url: bgMp4Url,
        name: rawBg?.item_title || rawBg?.name || '个人资料背景',
      }
    }
  } else {
    warnings.push(`头像框与背景拉取失败：${errorMessageOf(equippedResult.reason)}`)
  }

  if (badgesResult.status === 'fulfilled') {
    const { response } = badgesResult.value
    const badges = response?.badges ?? []
    profile.level = response?.player_level ?? null
    profile.xp = typeof response?.player_xp === 'number' ? response.player_xp : null

    const years = findPositiveBadge(badges, 1)
    if (years) {
      profile.yearsBadge = buildYearsOfServiceBadge(
        years.level,
        years.xp,
        profile.timeCreated ?? years.completionTime,
      )
    }

    const community = findPositiveBadge(badges, 2)
    if (community) {
      profile.communityAmbassadorBadge = buildCommunityAmbassadorBadge(
        community.level,
        community.xp,
      )
    }

    const collector = findPositiveBadge(badges, 13)
    if (collector) {
      profile.gameCollectorBadge = buildGameCollectorBadge(collector.level, collector.xp)
    }
  } else {
    warnings.push(`等级与徽章拉取失败：${errorMessageOf(badgesResult.reason)}`)
  }

  if (!profile.yearsBadge && profile.timeCreated) {
    const wholeYears = Math.floor((Date.now() / 1000 - profile.timeCreated) / (365.2425 * 86_400))
    if (wholeYears >= 1) {
      profile.yearsBadge = buildYearsOfServiceBadge(wholeYears, null, profile.timeCreated)
    }
  }

  let bans: BansInfo
  if (bansResult.status === 'fulfilled') {
    const row = bansResult.value.players?.[0]
    bans = row
      ? {
          status: 'ok',
          vacBanned: Boolean(row.VACBanned),
          numberOfVacBans: row.NumberOfVACBans ?? 0,
          numberOfGameBans: row.NumberOfGameBans ?? 0,
          daysSinceLastBan: row.DaysSinceLastBan ?? 0,
          communityBanned: Boolean(row.CommunityBanned),
          economyBan: row.EconomyBan ?? 'none',
        }
      : emptyBansInfo('GetPlayerBans 未返回该账号')
  } else {
    const message = errorMessageOf(bansResult.reason)
    warnings.push(`封禁状态拉取失败：${message}`)
    bans = emptyBansInfo(message)
  }

  let games: GamesSummary
  if (gamesResult.status === 'fulfilled') {
    const { response } = gamesResult.value
    const rawGames = response?.games
    if (!response || (!Array.isArray(rawGames) && typeof response.total_count !== 'number')) {
      games = emptyGamesSummary('private', '该账号的游戏详情为私密，无法获取近期游玩记录。')
    } else {
      const list = (rawGames ?? []).map(toRecentGame).slice(0, MAX_RECENT_GAMES_LIST)
      try {
        await enrichRecentGamesFromStore(list)
      } catch (error) {
        warnings.push(`游戏封面与中文名补全失败：${errorMessageOf(error)}`)
      }
      let recentMinutes = 0
      let topRecentGame: RecentGame | null = null

      for (const game of list) {
        recentMinutes += game.playtime2WeeksMinutes
        if (!topRecentGame || game.playtime2WeeksMinutes > topRecentGame.playtime2WeeksMinutes) {
          topRecentGame = game
        }
      }

      games = {
        status: 'ok',
        recentCount: response.total_count ?? list.length,
        recentMinutes,
        topRecentGame,
        games: list,
      }
    }
  } else {
    const message = errorMessageOf(gamesResult.reason)
    warnings.push(`游戏库拉取失败：${message}`)
    games = emptyGamesSummary('unavailable', message)
  }

  const viewModel: ProfileViewModel = {
    fetchedAt: Date.now(),
    apiKeyMissing: false,
    warnings,
    identity: buildSteamIdentity(steamId64, knownVanity),
    links: buildSteamLinks(steamId64),
    profile,
    bans,
    games,
  }

  return { status: 200, body: viewModel }
}
