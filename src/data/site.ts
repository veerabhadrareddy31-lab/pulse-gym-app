import {
  Dumbbell, HeartPulse, Users, Flame, Waves, ShieldCheck, type LucideIcon,
} from 'lucide-react';

export interface Facility {
  title: string;
  description: string;
  image: string;
  icon: LucideIcon;
}

export const facilities: Facility[] = [
  {
    title: 'Strength Training',
    description: 'Olympic platforms, rack farms and calibrated plates — engineered for progressive overload and serious hypertrophy.',
    image: 'https://images.pexels.com/photos/5327456/pexels-photo-5327456.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    icon: Dumbbell,
  },
  {
    title: 'Cardio Zone',
    description: 'Premium treadmills, assault bikes and rowers with personal screens, heart-rate zones and cinematic city views.',
    image: 'https://images.pexels.com/photos/12250460/pexels-photo-12250460.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    icon: HeartPulse,
  },
  {
    title: 'Personal Training',
    description: 'One-on-one coaching with elite trainers who build science-backed programs around your body, goals and schedule.',
    image: 'https://images.pexels.com/photos/7444444/pexels-photo-7444444.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    icon: Users,
  },
  {
    title: 'Functional Training',
    description: 'Battle ropes, sled tracks, kettlebells and open turf — build real-world power, mobility and resilience.',
    image: 'https://images.pexels.com/photos/7187951/pexels-photo-7187951.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    icon: Flame,
  },
  {
    title: 'Group Classes',
    description: 'HIIT, yoga, spin and mobility — live energy, expert instructors and a community that shows up for you.',
    image: 'https://images.pexels.com/photos/6339356/pexels-photo-6339356.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    icon: Waves,
  },
  {
    title: 'Locker & Recovery',
    description: 'Premium locker rooms, sauna, cold plunge and a calm lounge — recover like an athlete, leave refreshed.',
    image: 'https://images.pexels.com/photos/9145343/pexels-photo-9145343.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    icon: ShieldCheck,
  },
];

export const stats = [
  { value: '12K+', label: 'Active members' },
  { value: '45+', label: 'Expert coaches' },
  { value: '28', label: 'Locations' },
  { value: '4.9★', label: 'Member rating' },
];

export const transformations = [
  {
    name: 'Aarav Mehta',
    result: 'Lost 18kg in 6 months',
    quote: 'PULSE didn’t just change my body — it rebuilt my discipline. The coaches actually care.',
    image: 'https://images.pexels.com/photos/17944268/pexels-photo-17944268.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    name: 'Sara Kapoor',
    result: 'First marathon at 41',
    quote: 'I came in to lose weight and walked out an endurance athlete. The cardio zone is unreal.',
    image: 'https://images.pexels.com/photos/14055666/pexels-photo-14055666.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    name: 'Dev Sharma',
    result: 'Gained 8kg lean mass',
    quote: 'The strength floor is no joke. Proper platforms, real coaching, zero ego.',
    image: 'https://images.pexels.com/photos/9171160/pexels-photo-9171160.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];
