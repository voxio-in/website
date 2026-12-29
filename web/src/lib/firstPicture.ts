// The voice server sends plain black until the person's clip has loaded, and the SDK counts that as a
// video that arrives smoothly. This waits for the first picture with something in it.

const EVERY_MS = 60
const SIZE = 8
/** Out of 255. Black arrives as 0 to 2 after compression. */
const DARK = 12

function hasPicture(video: HTMLVideoElement, pen: CanvasRenderingContext2D): boolean {
  if (!video.videoWidth) return false
  pen.drawImage(video, 0, 0, SIZE, SIZE)
  return pen.getImageData(0, 0, SIZE, SIZE).data.some((v, i) => i % 4 !== 3 && v > DARK)
}

/** Calls `then` once `video()` shows something. Returns how to stop waiting. */
export function onFirstPicture(video: () => HTMLVideoElement | null, then: () => void): () => void {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const pen = canvas.getContext('2d', { willReadFrequently: true })
  const look = () => {
    const el = video()
    if (pen && !(el && hasPicture(el, pen))) return false
    clearInterval(timer)
    then()
    return true
  }
  const timer = setInterval(look, EVERY_MS)
  look()
  return () => clearInterval(timer)
}
