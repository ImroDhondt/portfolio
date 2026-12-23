<script setup lang="ts">
/** An opened tower on the workbench: how does this thing work? */
</script>

<template>
  <svg viewBox="0 0 360 250" aria-hidden="true">
    <defs>
      <linearGradient id="s2-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e5973a" />
        <stop offset="1" stop-color="#ffcf6e" />
      </linearGradient>
      <linearGradient id="s2-side" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#4a7683" />
        <stop offset="1" stop-color="#173641" />
      </linearGradient>
      <linearGradient id="s2-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fffbe0" stop-opacity=".85" />
        <stop offset="1" stop-color="#fffbe0" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path fill="url(#s2-wall)" d="M0 0h360v250H0z" />
    <!-- Blackboard with a diagram. -->
    <path fill="#8c4c1f" d="M18 18h150v98H18z" /><path fill="#1f5a50" d="M25 25h136v84H25z" />
    <g fill="none" stroke="#d9fff2" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity=".9">
      <path d="M38 38h32v18H38zM112 38h34v18h-34zM76 80h34v18H76zM70 47h42M54 56v33h22M129 56v33h-19" />
      <path d="M106 43l6 4-6 4M71 85l5 4-5 4M44 47h20M118 47h22M82 89h22" stroke-width="2" />
    </g>
    <path fill="#c98d4c" d="M14 114h158v6H14z" /><path fill="#fff" d="M40 110h14v4H40z" />
    <!-- Bench. -->
    <path fill="#7a3f22" d="M0 200h360v50H0z" /><path fill="#a95e34" d="M0 200h360v10H0z" /><path fill="#5f2f19" d="M0 230h360v3H0z" opacity=".5" />
    <!-- Lamp. -->
    <path fill="url(#s2-beam)" d="M286 62 206 204h140l-28-150z" opacity=".55" />
    <g fill="none" stroke="#c23b45" stroke-width="7" stroke-linecap="round"><path d="M334 200V112L304 52" /></g>
    <path fill="#8f2430" d="M314 196h40v8h-40z" /><path fill="#e8505b" d="M276 60c0-17 12-28 27-28s21 9 21 18z" /><ellipse cx="300" cy="57" rx="25" ry="7" transform="rotate(-12 300 57)" fill="#fffbe0" />
    <!-- Tower with its side open. -->
    <path fill="#0d232b" d="M196 208h106l10-6H206z" opacity=".5" />
    <path fill="#0f2a33" d="M272 84l18 8v112l-18 3z" /><path fill="url(#s2-side)" d="M178 82h96v125h-96z" />
    <path fill="#0a1c23" d="M186 90h80v109h-80z" />
    <path fill="#1d7a55" d="M192 96h56v78h-56z" /><path fill="#2aa673" d="M192 96h56v4h-56z" />
    <path fill="none" stroke="#7df2b8" stroke-width="1.5" d="M198 150h16v18M206 106v14h8M242 152h-12v16M242 108h-8v10" />
    <circle cx="222" cy="127" r="17" fill="#b9c9cf" /><circle cx="222" cy="127" r="13.5" fill="#233e48" />
    <g class="fan"><path fill="#8fb0bb" d="M222 127c-2-9 3-13 9-12 1 6-2 11-9 12zM222 127c9-2 13 3 12 9-6 1-11-2-12-9zM222 127c2 9-3 13-9 12-1-6 2-11 9-12zM222 127c-9 2-13-3-12-9 6-1 11 2 12 9z" /></g>
    <circle cx="222" cy="127" r="3" fill="#ffcf6e" />
    <path fill="#4f8cff" d="M252 98h5v42h-5z" /><path fill="#ff8fa3" d="M259 98h5v42h-5z" />
    <path fill="#30505c" d="M192 156h52v11h-52z" /><path fill="#ffcf6e" d="M194 167h34v3h-34z" />
    <path fill="#8fa5ad" d="M190 179h72v16h-72z" /><path fill="#516a74" d="M196 183h22v8h-22z" />
    <path fill="none" stroke="#ff6470" stroke-width="3" stroke-linecap="round" d="M256 181c10-16-2-24-6-32" /><path fill="none" stroke="#ffd74d" stroke-width="3" stroke-linecap="round" d="M250 181c8-10 0-16-4-22" />
    <!-- Loose side panel, books, screwdriver. -->
    <path fill="#6d99a6" d="M160 96l14-10v116l-20 6z" /><path fill="#3a6270" d="M160 96l4-3-4 113-6 2z" />
    <path fill="#22437e" d="M30 184h88v18H30z" /><path fill="#f8f2df" d="M34 187h80v11H34z" /><path fill="#3a6fd8" d="M30 182h88v5H30zM30 198h88v4H30zM30 182h9v20h-9z" />
    <path fill="#f8f2df" d="M42 168h72v11H42z" /><path fill="#ef5b6b" d="M38 164h78v5H38zM38 178h78v4H38zM38 164h10v18H38z" />
    <path fill="#f8f2df" d="M36 150h64v10H36z" /><path fill="#38b58b" d="M32 146h70v5H32zM32 160h70v4H32zM32 146h9v18h-9z" />
    <path fill="#dfe9ec" d="M60 220l52 4v4l-52-1z" /><path fill="#ef5b6b" d="M112 219c14-3 30 0 36 4s0 10-10 10-20-2-26-4z" /><path fill="#b83c4d" d="M114 226c10 3 22 4 34 1-2 5-8 6-14 6-8 0-16-2-20-4z" />
    <g fill="#c9d6da"><circle cx="186" cy="224" r="4" /><circle cx="202" cy="230" r="4" /><circle cx="214" cy="221" r="4" /></g><path stroke="#6c7f86" stroke-width="1.5" d="M184 224h4M202 228v4M212 220l4 2" />
  </svg>
</template>

<style scoped>
.fan {
  transform-origin: 222px 127px;
}

@media (prefers-reduced-motion: no-preference) {
  .fan {
    animation: spin 2.4s linear infinite;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
