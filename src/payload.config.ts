import { postgresAdapter } from '@payloadcms/db-postgres'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Brands } from './collections/Brands'
import { Products } from './collections/Products'
import { Enquiries } from './collections/Enquiries'
import { EnquiryRateLimits } from './collections/EnquiryRateLimits'
import { SiteContent } from './globals/SiteContent'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' — SSE Hardware',
      robots: 'noindex, nofollow',
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      beforeDashboard: ['./components/admin/EnquiryDashboardWidget#EnquiryDashboardWidget'],
      beforeNavLinks: ['./components/admin/AdminNavLogo#AdminNavLogo'],
      graphics: {
        Logo: './components/admin/AdminLogo#AdminLogo',
        Icon: './components/admin/AdminIcon#AdminIcon',
      },
      views: {
        login: {
          Component: './components/admin/LoginView#LoginView',
        },
      },
    },
  },
  collections: [Users, Media, Categories, Brands, Products, Enquiries, EnquiryRateLimits],
  globals: [SiteSettings, SiteContent],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    // Neon: pooled string for the app, direct string as fallback
    pool: {
      connectionString: process.env.DATABASE_URL_POOLED || process.env.DATABASE_URL || '',
    },
    // Schema changes go through migrations only (no auto-push), so the live DB stays safe
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['products', 'categories'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => (doc?.name ? `${doc.name} | SSE Hardware` : 'SSE Hardware'),
      generateDescription: ({ doc }) =>
        doc?.shortSpec ||
        (doc?.name
          ? `Buy ${doc.name} from SSE Hardware (Sri Siddalingeshwara Enterprises).`
          : ''),
      generateImage: ({ doc }) => (Array.isArray(doc?.images) ? doc.images[0] : doc?.image),
      generateURL: ({ collectionConfig, doc }) => {
        const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
        const slug = doc?.slug || ''
        return collectionConfig?.slug === 'categories'
          ? `${base}/category/${slug}`
          : `${base}/product/${slug}`
      },
    }),
  ],
})
