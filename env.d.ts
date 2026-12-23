/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// p5 ships types for its full build only. These are its smaller entry points.
declare module 'p5/core' {
  import p5 from 'p5'
  export default p5
}
declare module 'p5/shape' {
  import type p5 from 'p5'
  const addon: (instance: typeof p5) => void
  export default addon
}
declare module 'p5/color' {
  import type p5 from 'p5'
  const addon: (instance: typeof p5) => void
  export default addon
}
declare module 'p5/type' {
  import type p5 from 'p5'
  const addon: (instance: typeof p5) => void
  export default addon
}
declare module 'p5/math' {
  import type p5 from 'p5'
  const addon: (instance: typeof p5) => void
  export default addon
}
declare module 'p5/accessibility' {
  import type p5 from 'p5'
  const addon: (instance: typeof p5) => void
  export default addon
}
