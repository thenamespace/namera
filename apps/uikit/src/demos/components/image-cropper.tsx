import {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom
} from "@namera-ai/ui/components/ui/image-cropper"
import { Preview } from "../../features/docs/preview.tsx"

export const meta = {
  description: "Choose the part of an image to keep: drag a box, or pan and zoom under a fixed frame."
}

// A stand-in render: light pooling on ink, with the mark's bars.
const RENDER = `data:image/svg+xml,${
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'><defs><radialGradient id='a' cx='35%' cy='40%' r='60%'><stop offset='0' stop-color='#8f7dff' stop-opacity='.55'/><stop offset='1' stop-color='#000' stop-opacity='0'/></radialGradient><radialGradient id='b' cx='75%' cy='70%' r='50%'><stop offset='0' stop-color='#46d9c8' stop-opacity='.35'/><stop offset='1' stop-color='#000' stop-opacity='0'/></radialGradient></defs><rect width='1200' height='800' fill='#08080a'/><rect width='1200' height='800' fill='url(#b)'/><rect width='1200' height='800' fill='url(#a)'/><g fill='#f2f2f3' transform='translate(450 280) scale(1.6)'><path d='M52.9 21.5H0v21.2h52.9z'/><path d='M137.2 63.5h21.2V0H52.5v21.2h53v21.2h-53v21.1h53v21.2h-53v21.2h53v21.2h-53v21.2h105.9V84.7h-21.2z'/><path d='M52.9 63.8H0V85h52.9zM52.9 106.2H0v21.2h52.9zM180 63.8h-21.2V85H180z'/></g></svg>`
  )
}`

const CORNERS = ["nw", "ne", "sw", "se", "n", "e", "s", "w"] as const

export default function ImageCropperDemo() {
  return (
    <div className="grid gap-6">
      <Preview label="Box · 3 / 2" className="block p-6">
        <ImageCropper aria-label="Cover image" src={RENDER} aspectRatio={3 / 2} className="mx-auto max-w-2xl">
          <ImageCropperViewport>
            <ImageCropperImage alt="Cover render" />
            <ImageCropperSelection />
            {CORNERS.map((position) => <ImageCropperHandle key={position} position={position} />)}
          </ImageCropperViewport>
          <div className="flex items-center gap-2">
            <ImageCropperRotate />
            <ImageCropperFlip />
            <ImageCropperZoom className="ml-2" />
          </div>
        </ImageCropper>
      </Preview>
      <Preview label="Frame · avatar" className="block p-6">
        <ImageCropper
          aria-label="Agent picture"
          src={RENDER}
          mode="frame"
          shape="circle"
          aspectRatio={1}
          className="mx-auto max-w-sm"
        >
          <ImageCropperViewport className="aspect-square">
            <ImageCropperImage alt="Agent render" />
            <ImageCropperSelection />
          </ImageCropperViewport>
          <ImageCropperZoom />
        </ImageCropper>
      </Preview>
    </div>
  )
}
