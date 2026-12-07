import { AppIconSection } from "../../features/brand/app-icon-section.tsx"
import { LogoSection } from "../../features/brand/logo-section.tsx"

export const meta = {
  title: "Logo and app icon",
  description: "The mark, its lockups and the app icon. In every lockup the mark stands as tall as the capitals."
}

export default function BrandDemo() {
  return (
    <div className="grid gap-20">
      <section className="grid gap-6">
        <h2 className="font-sans text-heading text-fg-1">Logo</h2>
        <LogoSection />
      </section>
      <section className="grid gap-6">
        <h2 className="font-sans text-heading text-fg-1">App icon</h2>
        <AppIconSection />
      </section>
    </div>
  )
}
