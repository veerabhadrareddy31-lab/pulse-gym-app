import { Hero } from './Hero';
import { About } from './About';
import { Facilities } from './Facilities';
import { Memberships } from './Memberships';
import { Transformations } from './Transformations';
import { CtaBand } from './CtaBand';

export default function LandingPage() {
  return (
    <div className="pt-16">
      <Hero />
      <About />
      <Facilities />
      <Memberships />
      <Transformations />
      <CtaBand />
    </div>
  );
}
