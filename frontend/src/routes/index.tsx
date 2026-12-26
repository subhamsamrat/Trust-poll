import { createFileRoute } from '@tanstack/react-router'
import {
  CtaSection,
  FaqSection,
  FeaturesSection,
  HeroSection,
  LivePollDemoSection,
  ProductDemoSection,
  ShowcaseSection,
  StatsSection,
  WhyChooseSection,
} from '#/components/home'

export const Route = createFileRoute('/')({ component: App })

function App() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center px-4 pb-16 sm:px-6 lg:px-8">
      <HeroSection />
      <FeaturesSection />
      <StatsSection />
      <ProductDemoSection />
      <ShowcaseSection />
      <LivePollDemoSection />
      <WhyChooseSection />
      <FaqSection />
      <CtaSection />
    </div>
  )
}
