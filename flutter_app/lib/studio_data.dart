class StudioService {
  const StudioService(this.title, this.description, this.price, this.iconLabel);
  final String title, description, price, iconLabel;
}

const services = <StudioService>[
  StudioService('Websites', 'Mobile-first websites that help people find you and get in touch.', 'From TSh 350,000', '01'),
  StudioService('Apps', 'Web and mobile apps shaped around the way your team works.', 'From TSh 800,000', '02'),
  StudioService('Business systems', 'Practical systems for day-to-day operations, from retail to care.', 'From TSh 1,200,000', '03'),
];

class StudioProject {
  const StudioProject({required this.id, required this.title, required this.type, required this.description, required this.image, required this.url});
  final String id, title, type, description, image, url;
}

const projects = <StudioProject>[
  StudioProject(id: 'faida', title: 'Faida POS', type: 'RETAIL · BUSINESS SYSTEM', description: 'Sales, stock and receipts for everyday retail operations.', image: 'https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497492/faidahq.png', url: 'https://faida-hq.vercel.app/'),
  StudioProject(id: 'uaut', title: 'UAUT Connect', type: 'EDUCATION · WEB PORTAL', description: 'A campus and admissions portal for the United African University of Tanzania.', image: 'https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497518/uautconnect.png', url: 'https://www.uautconnect.com/'),
  StudioProject(id: 'aymi', title: 'AYMI Africa Hub', type: 'NON-PROFIT · 2026', description: 'A hub for a pan-African youth movement, its programmes and membership.', image: 'https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791497521/aymi.png', url: 'https://www.aymiafrica.org/'),
  StudioProject(id: 'caretrack', title: 'CareTrack', type: 'CARE · BUSINESS SYSTEM', description: 'A platform for care teams to keep everyday records together.', image: 'https://res.cloudinary.com/oc8018um/image/upload/f_auto,q_auto,w_840,dpr_auto/v1791639277/Screenshot_2026-10-03_130847.png', url: 'https://caretrack-six.vercel.app/dashboard'),
];

const phases = <({String title, String description})>[
  (title: 'Discovery & scope', description: 'We discuss your needs and agree on a written scope.'),
  (title: 'Prototype', description: 'Review the experience before the build begins.'),
  (title: 'Build & review', description: 'See progress and give feedback as the product takes shape.'),
  (title: 'Launch & training', description: 'Prepare the release and hand over to your team.'),
  (title: 'Care & support', description: 'Discuss the support your project needs after launch.'),
];
