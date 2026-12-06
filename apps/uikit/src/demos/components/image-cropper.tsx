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

// A stand-in photo: a soft gradient landscape.
const RENDER = `data:image/svg+xml,${
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'><defs><linearGradient id='sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2b3a55'/><stop offset='1' stop-color='#c98b6b'/></linearGradient></defs><rect width='1200' height='800' fill='url(#sky)'/><circle cx='820' cy='420' r='90' fill='#f4d6a0'/><path d='M0 560 L260 380 L460 540 L700 330 L1000 560 L1200 440 V800 H0Z' fill='#1d2433'/><path d='M0 660 L340 520 L620 660 L900 540 L1200 650 V800 H0Z' fill='#11161f'/></svg>`
  )
}`

const CORNERS = ["nw", "ne", "sw", "se", "n", "e", "s", "w"] as const

export default function ImageCropperDemo() {
  return (
    <div className="grid gap-16">
      <Preview label="Box · 3 / 2">
        <ImageCropper aria-label="Cover image" src={RENDER} aspectRatio={3 / 2} className="max-w-2xl">
          <ImageCropperViewport>
            <ImageCropperImage alt="Mountain landscape" />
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
      <Preview label="Frame · avatar">
        <ImageCropper
          aria-label="Profile picture"
          src={RENDER}
          mode="frame"
          shape="circle"
          aspectRatio={1}
          className="max-w-sm"
        >
          <ImageCropperViewport className="aspect-square">
            <ImageCropperImage alt="Profile photo" />
            <ImageCropperSelection />
          </ImageCropperViewport>
          <ImageCropperZoom />
        </ImageCropper>
      </Preview>
    </div>
  )
}
