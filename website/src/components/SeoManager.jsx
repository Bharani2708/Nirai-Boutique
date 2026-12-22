import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE_URL = 'https://niraiboutique.in'
const DEFAULT_IMAGE = `${SITE_URL}/images/hero-jewelry.jpg`
const INDEX_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
const NOINDEX_ROBOTS = 'noindex, nofollow'

const PATH_TO_CATEGORY = {
  '/bracelets': 'Bracelets & Cuffs',
  '/bangles': 'Bracelets & Cuffs',
  '/chains': 'Chains & Pendants',
  '/necklaces': 'Chains & Pendants',
  '/rings': 'Rings & Anklets',
  '/anklets': 'Rings & Anklets',
  '/earrings': 'Earrings & Hair Clips',
  '/hair-accessories': 'Hair Accessories',
}

const CATEGORY_TO_PATH = {
  'Bracelets & Cuffs': '/bracelets',
  'Bangles & Bracelets': '/bracelets',
  'Chains & Pendants': '/chains',
  Necklaces: '/chains',
  'Rings & Anklets': '/rings',
  Rings: '/rings',
  Anklets: '/anklets',
  'Earrings & Hair Clips': '/earrings',
  Earrings: '/earrings',
  'Hair Accessories': '/hair-accessories',
}

const CATEGORY_MATCHERS = {
  'Bracelets & Cuffs': ['Bracelets & Cuffs', 'Bangles & Bracelets'],
  'Chains & Pendants': ['Chains & Pendants', 'Necklaces'],
  'Rings & Anklets': ['Rings & Anklets', 'Rings', 'Anklets'],
  'Earrings & Hair Clips': ['Earrings & Hair Clips', 'Earrings', 'Hair Accessories'],
  'Hair Accessories': ['Hair Accessories'],
}

const CATEGORY_SEO = {
  'Bracelets & Cuffs': {
    title: 'Anti-Tarnish Bracelets & Clover Cuffs India | Nirai Boutique',
    description:
      'Shop waterproof anti-tarnish stainless steel clover cuffs, nail bracelets, kadas, and beaded cuffs at Nirai Boutique with Pan-India parcel delivery.',
    image: `${SITE_URL}/images/prod-bangles-stack.jpg`,
  },
  'Chains & Pendants': {
    title: 'Anti-Tarnish Stainless Steel Chains & Pendants | Nirai Boutique',
    description:
      'Shop waterproof 316L stainless steel butterfly, evil-eye & layered pendant chains at Nirai Boutique. Pan-India parcel dispatch.',
    image: `${SITE_URL}/images/prod-pearl-necklace.jpg`,
  },
  'Rings & Anklets': {
    title: 'Minimalist Daily Rings & Fashion Anklets Online | Nirai Boutique',
    description:
      'Discover adjustable anti-tarnish rings, crystal bands, and trendy charm anklets (payal) at Nirai Boutique with direct WhatsApp ordering.',
    image: `${SITE_URL}/images/prod-solitaire-ring.jpg`,
  },
  'Earrings & Hair Clips': {
    title: 'Korean Studs, Pearl Hoops & Hair Claw Clips | Nirai Boutique',
    description:
      'Browse Korean ear studs, sculpted hoops, pearl drops, floral hair claw clips, and multi-pair earring sets from Nirai Boutique.',
    image: `${SITE_URL}/images/prod-gold-earrings.jpg`,
  },
  'Hair Accessories': {
    title: 'Korean Hair Claw Clips, Scrunchies & Hair Pins | Nirai Boutique',
    description:
      'Shop pastel floral hair claw clips, satin scrunchies, pearl hair pins, and bow clips at Nirai Boutique Fashion & Accessories.',
    image: `${SITE_URL}/images/prod-pearl-studs.jpg`,
  },
}

const PRIVATE_ROUTES = {
  '/login': {
    title: 'Client Sign In | Nirai Boutique',
    description: 'Sign in or create your Nirai Boutique Fashion & Accessories client account.',
  },
  '/profile': {
    title: 'My Profile | Nirai Boutique',
    description: 'Manage your Nirai Boutique profile and saved details.',
  },
  '/addresses': {
    title: 'Saved Delivery Addresses | Nirai Boutique',
    description: 'Manage saved parcel delivery addresses at Nirai Boutique.',
  },
  '/orders': {
    title: 'Order History & Parcel Tracking | Nirai Boutique',
    description: 'Track your Nirai Boutique orders and parcel transport bills.',
  },
}

function resolveProductImageUrl(product) {
  const raw = product?.image || ''
  if (raw.startsWith('http://') || raw.startsWith('https://')) return raw
  if (raw.startsWith('/')) return `${SITE_URL}${raw}`
  return CATEGORY_SEO[product?.category]?.image || DEFAULT_IMAGE
}

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attrName, attrValue)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

export function SeoManager({ products = [] }) {
  const location = useLocation()

  useEffect(() => {
    const pathname = location.pathname
    const params = new URLSearchParams(location.search)
    const category = PATH_TO_CATEGORY[pathname] || params.get('category') || ''

    let title = 'Nirai Boutique — Fashion & Accessories | Anti-Tarnish Chains, Bracelets & Hair Clips'
    let description =
      'Shop Nirai Boutique Fashion & Accessories for waterproof anti-tarnish stainless steel chains, clover bracelets, minimalist rings, anklets, Korean earrings & hair claw clips.'
    let robots = INDEX_ROBOTS
    let canonical = `${SITE_URL}/`
    let image = DEFAULT_IMAGE
    let isPublicIndexable = true

    if (PRIVATE_ROUTES[pathname]) {
      const priv = PRIVATE_ROUTES[pathname]
      title = priv.title
      description = priv.description
      robots = NOINDEX_ROBOTS
      canonical = `${SITE_URL}${pathname}`
      isPublicIndexable = false
    } else if (pathname === '/shop' || PATH_TO_CATEGORY[pathname]) {
      if (category && CATEGORY_SEO[category]) {
        const catSeo = CATEGORY_SEO[category]
        const catPath = CATEGORY_TO_PATH[category] || `/shop?category=${encodeURIComponent(category)}`
        title = catSeo.title
        description = catSeo.description
        image = catSeo.image
        canonical = `${SITE_URL}${catPath}`
      } else {
        title = 'Shop All Fashion & Accessories | Nirai Boutique'
        description =
          'Browse anti-tarnish stainless steel bracelets, minimalist chains, anklets, rings, Korean ear studs, and floral hair claw clips at Nirai Boutique.'
        canonical = `${SITE_URL}/shop`
      }
    }

    document.title = title
    upsertCanonical(canonical)
    upsertMeta('meta[name="description"]', 'name', 'description', description)
    upsertMeta('meta[name="robots"]', 'name', 'robots', robots)
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', title)
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description)
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonical)
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', image)
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title)
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image)

    const existingScript = document.getElementById('nirai-dynamic-jsonld')
    if (!isPublicIndexable) {
      if (existingScript) existingScript.remove()
      return
    }

    const allowedCats = category && category !== 'All' ? CATEGORY_MATCHERS[category] || [category] : null
    const scopedProducts = allowedCats
      ? products.filter((p) => allowedCats.includes(p.category))
      : products

    const breadcrumbs = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    ]
    if (pathname === '/shop' || PATH_TO_CATEGORY[pathname]) {
      breadcrumbs.push({
        '@type': 'ListItem',
        position: 2,
        name: 'Shop All Accessories',
        item: `${SITE_URL}/shop`,
      })
      if (category && category !== 'All') {
        breadcrumbs.push({
          '@type': 'ListItem',
          position: 3,
          name: category,
          item: canonical,
        })
      }
    }

    const graph = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs,
      },
    ]

    if (scopedProducts.length > 0) {
      graph.push({
        '@type': 'ItemList',
        name: category ? `${category} — Nirai Boutique` : 'Nirai Boutique Fashion & Accessories',
        numberOfItems: scopedProducts.length,
        itemListElement: scopedProducts.slice(0, 24).map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name: product.name,
            description: product.description || product.subtitle,
            category: product.category,
            material: product.material,
            image: resolveProductImageUrl(product),
            brand: {
              '@type': 'Brand',
              name: 'Nirai Boutique',
            },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: Number(product.price),
              availability:
                Number(product.stock) > 0
                  ? 'https://schema.org/InStock'
                  : 'https://schema.org/OutOfStock',
              url: `${SITE_URL}${CATEGORY_TO_PATH[product.category] || '/shop'}`,
            },
          },
        })),
      })
    }

    let script = existingScript
    if (!script) {
      script = document.createElement('script')
      script.id = 'nirai-dynamic-jsonld'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    })
  }, [location.pathname, location.search, products])

  return null
}
