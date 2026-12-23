import { ImageBitmapLoader, Texture } from 'three'

/** Decodes away from the main thread, so a large picture does not stop the page. */
const loader = new ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' })

export async function loadTexture(url: string): Promise<Texture> {
  const texture = new Texture(await loader.loadAsync(url))
  // The bitmap is already flipped.
  texture.flipY = false
  texture.needsUpdate = true
  return texture
}

/** Frees the picture as well; three.js only frees its copy on the GPU. */
export function freeTexture(texture: Texture): void {
  const image = texture.image as unknown
  if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) image.close()
  texture.dispose()
}
