// Bright variants of the four brand colors for text on dark surfaces.
export const accents = {
  orange: '#FF6B35',
  cyan: '#00F5FF',
  purple: '#C18AFF',
  pink: '#FF609D',
}

export const pageTone = {
  '/about': 'purple',
  '/robots': 'cyan',
  '/lab-setup': 'cyan',
  '/achievement': 'pink',
  '/competitions': 'pink',
  '/blog': 'purple',
  '/training': 'orange',
  '/events': 'orange',
}

// Keep each CMS control in sync with the content it manages.
export const cardTone = {
  photo: 'purple',
  achievement: 'pink',
  robot: 'cyan',
  star: 'orange',
  cert: 'cyan',
  testimonial: 'purple',
  blog: pageTone['/blog'],
  competition: pageTone['/competitions'],
  lab: pageTone['/lab-setup'],
  package: pageTone['/lab-setup'],
}

export const ownerAccent = tone => ({ '--owner-accent': accents[tone] || accents.orange })
