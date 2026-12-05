import { usePageMeta } from './utils/usePageMeta'
import Hero from './sections/Hero'
import Showcase from './sections/Showcase'
import RouteBuilder from './components/RouteBuilder'
import SectionHeading from './components/SectionHeading'
import GalleryStrip from './components/GalleryStrip'
import InquiryForm from './components/InquiryForm'
import Faq from './components/Faq'

export default function App() {
  // Each route owns the title, otherwise it keeps whatever the last page set.
  usePageMeta('/')

  return (
    <main id="main" tabIndex={-1}>
      <Hero />

      {/* Пътят на дървото: the wood's way from the yard to the site, a photo and a line of copy per step. */}
      <Showcase />

      {/* Изберете вашия път: the visitor's own route, from the yard to their site. */}
      <RouteBuilder />

      <section aria-labelledby="gallery-heading" className="bg-timber-ground/70 py-14 md:py-24">
        <div className="mx-auto mb-8 max-w-[1200px] px-5 md:mb-12 md:px-8">
          <SectionHeading
            eyebrow="От базата"
            title="Снимки от"
            accent="склада"
            aside="Складът в Разлог, подреденият материал и натоварените камиони."
          />
        </div>
        <h2 id="gallery-heading" className="sr-only">
          Галерия
        </h2>
        <GalleryStrip />
      </section>

      <section id="inquiry" aria-labelledby="inquiry-heading" className="bg-timber-paper py-14 md:py-24">
        <h2 id="inquiry-heading" className="sr-only">
          Запитване
        </h2>
        <div className="mx-auto max-w-[760px] px-5 md:px-8">
          <InquiryForm />
        </div>
      </section>

      <section aria-labelledby="faq-heading" className="bg-timber-ground/70 py-14 md:py-24">
        <div className="mx-auto max-w-[900px] px-5 md:px-8">
          <SectionHeading id="faq-heading" eyebrow="Въпроси" title="Често задавани" accent="въпроси" />
          <div className="mt-9 md:mt-12">
            <Faq />
          </div>
        </div>
      </section>
    </main>
  )
}
