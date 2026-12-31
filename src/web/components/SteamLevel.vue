<template>
  <span class="steam-level-wrap" :style="wrapStyle">
    <span class="friendPlayerLevel" :class="levelStyle.classes" :style="badgeStyle">
      <span class="friendPlayerLevelNum tabular">{{ level }}</span>
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getSteamLevelStyle } from '../utils/level-sprite'

const props = withDefaults(
  defineProps<{
    level: number
    size?: number
  }>(),
  {
    size: 28,
  },
)

const levelStyle = computed(() => getSteamLevelStyle(props.level))
const wrapStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
}))
const badgeStyle = computed(() => ({
  ...levelStyle.value.style,
  transform: `scale(${props.size / 32})`,
}))
</script>

<style lang="scss" scoped>
@use '../styles/mixins' as *;

.steam-level-wrap {
  @include flex-center(true);
  flex-shrink: 0;
}

.friendPlayerLevel {
  box-sizing: content-box;
  display: inline-block;
  flex-shrink: 0;
  font-size: 16px;
  font-weight: 400;
  border-radius: 16px;
  border: solid #ffffff 2px;
  height: 28px;
  width: 28px;
  line-height: 28px;
  text-align: center;
  transform-origin: center;
  background-repeat: no-repeat;
  background-position: 0 0;

  .friendPlayerLevelNum {
    color: #ffffff;
  }

  $level-colors: (
    0: #9b9b9b,
    10: #c02942,
    20: #d95b43,
    30: #fecc23,
    40: #467a3c,
    50: #4e8ddb,
    60: #7652c9,
    70: #c252c9,
    80: #542437,
    90: #997c52,
  );

  @each $tier, $color in $level-colors {
    &.lvl_#{$tier} {
      border-color: $color;
    }
  }

  &.lvl_sprite {
    border: none;
    border-radius: 0;
    font-size: 14px;
    height: 32px;
    width: 32px;
    line-height: 32px;
    text-shadow: 1px 1px #1a1a1a;
  }

  &.lvl_compact {
    font-size: 11px;
  }

  @for $i from 1 through 9 {
    &.lvl_plus_#{$i * 10} {
      background-position: 0 #{$i * -32}px;
    }
  }
}
</style>
