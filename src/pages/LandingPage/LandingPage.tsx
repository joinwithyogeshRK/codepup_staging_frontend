
import ProjectGallery from '@/components/ProjectGallery';
import Footer from '@/components/ui/footer';


import { Hero } from '@/components/ui/hero-1'
import { FAQDemo } from '@/sections/FAQ';
import Pricing from '@/sections/PricingSection';
import Testimonials from '@/sections/Testimonials';
import React from 'react'

const LandingPage = () => {
  return (
    <div>
      <section>
        <Hero
          subtitle={
            "CodePup transforms your imagination into production-ready apps with one command"
          }
        />
      </section>
      <section id="gallery">
        <ProjectGallery />
      </section>
      <section id="testimonials">
        <Testimonials />
      </section>
      <section id="pricing">
        <Pricing/>
      </section>
      <section id="faq">
        <FAQDemo />
      </section>
      <section id="footer">
        <Footer/>
      </section>
    </div>
  );
}

export default LandingPage
