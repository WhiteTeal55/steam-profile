const LEVEL_SPRITE_BASE = 'https://community.fastly.steamstatic.com/public/shared/images/community'

const LEVEL_SPRITE_FILES: Record<number, string> = {
  100: 'levels_hexagons.png',
  200: 'levels_shields.png',
  300: 'levels_books.png',
  400: 'levels_chevrons.png',
  500: 'levels_circle2.png',
  600: 'levels_angle.png',
  700: 'levels_flag.png',
  800: 'levels_wings.png',
  900: 'levels_arrows.png',
  1000: 'levels_crystals.png',
  1100: 'levels_space.png',
  1200: 'levels_waterelement.png',
  1300: 'levels_fireelement.png',
  1400: 'levels_earthelement.png',
  1500: 'levels_airelement_1-2.png',
  1600: 'levels_airelement_3-4.png',
  1700: 'levels_airelement_5-6.png',
  1800: 'levels_airelement_7-8.png',
  1900: 'levels_airelement_9-10.png',
  2000: 'levels_geo_1-2.png?v=2',
  2100: 'levels_geo_3-4.png?v=2',
  2200: 'levels_geo_5-6.png?v=2',
  2300: 'levels_geo_7-8.png?v=2',
  2400: 'levels_geo_9-10.png?v=2',
  2500: 'levels_mandala_1-2.png?v=2',
  2600: 'levels_mandala_3-4.png?v=2',
  2700: 'levels_mandala_5-6.png?v=2',
  2800: 'levels_mandala_7-8.png?v=2',
  2900: 'levels_mandala_9-10.png?v=2',
  3000: 'levels_spiro_1-2.png?v=2',
  3100: 'levels_spiro_3-4.png?v=2',
  3200: 'levels_spiro_5-6.png?v=2',
  3300: 'levels_spiro_7-8.png?v=2',
  3400: 'levels_spiro_9-10.png?v=2',
  3500: 'levels_patterns_1-2.png?v=2',
  3600: 'levels_patterns_3-4.png?v=2',
  3700: 'levels_patterns_5-6.png?v=2',
  3800: 'levels_patterns_7-8.png?v=2',
  3900: 'levels_patterns_9-10.png?v=2',
  4000: 'levels_shapes_1.png?v=2',
  4100: 'levels_shapes_2.png?v=2',
  4200: 'levels_shapes_3.png?v=2',
  4300: 'levels_shapes_4.png?v=2',
  4400: 'levels_shapes_5.png?v=2',
  4500: 'levels_grunge_1.png?v=2',
  4600: 'levels_grunge_2.png?v=2',
  4700: 'levels_grunge_3.png?v=2',
  4800: 'levels_grunge_4.png?v=2',
  4900: 'levels_grunge_5.png?v=2',
  5000: 'levels_halftone_1.png?v=2',
  5100: 'levels_halftone_2.png?v=2',
  5200: 'levels_halftone_3.png?v=2',
  5300: 'levels_5300_dashes.png',
  5400: 'levels_5400_crosshatch.png',
  5500: 'levels_5500_spiral.png',
  5600: 'levels_5600_leaves.png',
  5700: 'levels_5700_mountain.png',
  5800: 'levels_5800_rain.png',
  5900: 'levels_5900_tornado.png',
  6000: 'levels_6000_snowflake.png',
  6100: 'levels_6100_crown.png',
}

export interface SteamLevelStyle {
  classes: string[]
  style: Record<string, string>
}

export function getSteamLevelStyle(rawLevel: number): SteamLevelStyle {
  const level = Math.max(0, Math.floor(rawLevel))
  if (level < 100) {
    const bucket = Math.floor(level / 10) * 10
    return {
      classes: [`lvl_${bucket}`],
      style: {},
    }
  }

  const hundreds = Math.min(Math.floor(level / 100) * 100, 6100)
  const tens = Math.floor((level % 100) / 10) * 10
  const classes = ['lvl_sprite', `lvl_${hundreds}`]
  if (tens > 0) {
    classes.push(`lvl_plus_${tens}`)
  }
  if (level >= 1000) {
    classes.push('lvl_compact')
  }

  const spriteFile = LEVEL_SPRITE_FILES[hundreds]
  return {
    classes,
    style: spriteFile ? { backgroundImage: `url('${LEVEL_SPRITE_BASE}/${spriteFile}')` } : {},
  }
}
