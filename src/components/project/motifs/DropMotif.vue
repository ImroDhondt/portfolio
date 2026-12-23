<!-- Edge Case: an answer falls through the floors of a stack. -->
<template>
  <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet">
    <g v-for="i in 5" :key="i">
      <path class="m-line" :d="i < 4 ? `M20 ${i * 34}H82M118 ${i * 34}H180` : `M20 ${i * 34}H180`" />
    </g>
    <path class="m-dim" d="M100 8V108" stroke-dasharray="3 5" />
    <rect class="m-fill" x="90" y="108" width="20" height="24" rx="10" />
    <path class="m-line" d="M90 114l-10-5M90 122H78M110 114l10-5M110 122h12" />
  </svg>
</template>
