/*
 * Capturing WebGL canvases. Paper shaders and three.js clear their drawing buffer after each frame, so reading pixels
 * directly can return a blank image; a media stream receives every composited frame instead, whatever the context's
 * settings.
 */

const nextFrame = (video: HTMLVideoElement) =>
  new Promise<void>((resolve) => video.requestVideoFrameCallback(() => resolve()))

/** One frame of a canvas, as a PNG at the canvas's pixel size. */
export async function captureFrame(canvas: HTMLCanvasElement): Promise<Blob> {
  const stream = canvas.captureStream()
  const video = Object.assign(document.createElement("video"), { srcObject: stream, muted: true, playsInline: true })
  try {
    await video.play()
    await nextFrame(video)
    const out = document.createElement("canvas")
    out.width = video.videoWidth
    out.height = video.videoHeight
    out.getContext("2d")?.drawImage(video, 0, 0)
    return await new Promise<Blob>((resolve, reject) =>
      out.toBlob((blob) => (blob === null ? reject(new Error("PNG encoding failed")) : resolve(blob)), "image/png")
    )
  } finally {
    for (const track of stream.getTracks()) track.stop()
  }
}

/** The video container the browser can record, MP4 first. */
export function videoFormat(): { readonly mimeType: string; readonly extension: "mp4" | "webm" } | undefined {
  const candidates = [
    ["video/mp4;codecs=avc1", "mp4"],
    ["video/mp4", "mp4"],
    ["video/webm;codecs=vp9", "webm"],
    ["video/webm", "webm"]
  ] as const
  if (typeof MediaRecorder === "undefined") return undefined
  const found = candidates.find(([mimeType]) => MediaRecorder.isTypeSupported(mimeType))
  return found === undefined ? undefined : { mimeType: found[0], extension: found[1] }
}

/** Records `seconds` of a canvas at 60 fps and a high bitrate. */
export async function recordCanvas(canvas: HTMLCanvasElement, seconds: number): Promise<Blob> {
  const format = videoFormat()
  if (format === undefined) throw new Error("This browser cannot record video")
  const stream = canvas.captureStream(60)
  const recorder = new MediaRecorder(stream, { mimeType: format.mimeType, videoBitsPerSecond: 16_000_000 })
  const chunks: Array<Blob> = []
  recorder.ondataavailable = (event) => chunks.push(event.data)
  const stopped = new Promise<void>((resolve) => recorder.addEventListener("stop", () => resolve()))
  recorder.start()
  await new Promise((resolve) => setTimeout(resolve, seconds * 1000))
  recorder.stop()
  await stopped
  for (const track of stream.getTracks()) track.stop()
  return new Blob(chunks, { type: format.mimeType.split(";")[0] })
}
