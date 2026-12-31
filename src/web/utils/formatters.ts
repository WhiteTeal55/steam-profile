function formatElapsedParts(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const days = Math.floor(safe / 86_400)
  const hours = Math.floor((safe % 86_400) / 3600)
  const minutes = Math.floor((safe % 3600) / 60)
  const seconds = safe % 60
  const parts: string[] = []
  if (days > 0) {
    parts.push(`${days.toLocaleString('en-US')} 天`)
  }
  if (hours > 0) {
    parts.push(`${hours} 小时`)
  }
  if (minutes > 0) {
    parts.push(`${minutes} 分钟`)
  }
  if (seconds > 0 || parts.length === 0) {
    parts.push(`${seconds} 秒`)
  }
  return parts.join(' ')
}

export function formatPlaytime(minutes: number): string {
  const safe = Math.max(0, Math.floor(minutes))
  const hours = Math.floor(safe / 60)
  const remMinutes = safe % 60
  if (hours === 0) {
    return `${remMinutes} 分钟`
  }
  if (remMinutes === 0) {
    return `${hours.toLocaleString('en-US')} 小时`
  }
  return `${hours.toLocaleString('en-US')} 小时 ${remMinutes} 分钟`
}

export function formatUtcTimestamp(unixSeconds: number, local = false): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
      ...(local ? { timeZoneName: 'shortOffset' } : { timeZone: 'UTC' }),
    })
      .formatToParts(unixSeconds * 1000)
      .map(({ type, value }) => [type, value]),
  )
  const tz = parts.timeZoneName?.replace('GMT', 'UTC') ?? 'UTC'
  return `${parts.year} 年 ${parts.month} 月 ${parts.day} 日 ${parts.hour}:${parts.minute}:${parts.second} ${tz}`
}

export function formatAccountAge(unixSeconds: number): string {
  return formatElapsedParts(Date.now() / 1000 - unixSeconds)
}

export function formatLastOnlineAgo(unixSeconds: number): string | null {
  if (!unixSeconds || unixSeconds <= 0) {
    return null
  }
  return `${formatElapsedParts(Date.now() / 1000 - unixSeconds)}前`
}
