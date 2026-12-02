// What Voxio knows about the fixture site, in the shape forCall returns (as if mapped): the menu and a few facts.
// Used for the "with site data" half of the matrix.
const at = '2026-11-01T10:00:00Z'
const f = (topic: string, subject: string, key: string, value: string, url: string) => ({ topic, subject, key, value, validFor: '2026-27', url: `https://jkr-university.test${url}`, checkedAt: at, trust: 'html' })
export const KNOWLEDGE = {
  ok: true,
  nav: [
    { label: 'Home', path: '/' }, { label: 'Admissions', path: '/admissions' }, { label: 'Fee structure', path: '/fees' }, { label: 'Hostel', path: '/hostel' },
    { label: 'Scholarships', path: '/scholarships' }, { label: 'Placements', path: '/placements' }, { label: 'Enquire now', path: '/enquire' }, { label: 'Apply online', path: '/apply' }, { label: 'Contact', path: '/contact' },
  ],
  facts: [
    f('fees', 'B.Tech Computer Science', 'tuition per year', '₹2,75,000', '/fees'),
    f('fees', 'B.Tech Electronics', 'tuition per year', '₹2,20,000', '/fees'),
    f('fees', 'BBA', 'tuition per year', '₹1,30,000', '/fees'),
    f('fees', 'MBA', 'tuition per year', '₹2,50,000', '/fees'),
    f('hostel', 'Twin sharing (AC)', 'hostel fee per year with mess', '₹1,40,000', '/hostel'),
    f('hostel', 'Triple sharing (non-AC)', 'hostel fee per year with mess', '₹95,000', '/hostel'),
    f('dates', 'Admissions 2026-27', 'last date to apply', '30 June 2026', '/'),
    f('fees', 'Application', 'application fee', '₹1,200', '/admissions'),
  ],
  notes: [],
}
