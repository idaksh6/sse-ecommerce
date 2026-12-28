import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Customers } from './collections/Customers'
import { ActivityLogs } from './collections/ActivityLogs'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Brands } from './collections/Brands'
import { Products } from './collections/Products'
import { Enquiries } from './collections/Enquiries'
import { EnquiryRateLimits } from './collections/EnquiryRateLimits'
import { SiteContent } from './globals/SiteContent'
import { SiteSettings } from './globals/SiteSettings'
import { buildAbsoluteUrl } from './lib/seo'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    theme: 'light',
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
  collections: [Enquiries, Customers, Products, Categories, Brands, Media, Users, ActivityLogs, EnquiryRateLimits],
  globals: [SiteContent, SiteSettings],
  editor: lexicalEditor(),
  // Sent through Gmail. Without these two settings, emails are only written to the server log
  ...(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD
    ? {
        email: nodemailerAdapter({
          defaultFromAddress: process.env.GMAIL_USER.trim(),
          defaultFromName: 'SSE Hardware',
          skipVerify: true,
          transportOptions: {
            host: 'smtp.gmail.com',
            port: 465,
            secure: true,
            auth: {
              user: process.env.GMAIL_USER.trim(),
              // Google shows the app password with spaces
              pass: process.env.GMAIL_APP_PASSWORD.replace(/\s/g, ''),
            },
            // Fail quickly so a customer isn't kept waiting
            connectionTimeout: 10000,
            greetingTimeout: 10000,
            socketTimeout: 15000,
          },
        }),
      }
    : {}),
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
        (doc?.name ? `Buy ${doc.name} from SSE Hardware (Sri Siddalingeshwara Enterprises).` : ''),
      generateImage: ({ doc }) => (Array.isArray(doc?.images) ? doc.images[0] : doc?.image),
      generateURL: ({ collectionConfig, doc }) =>
        buildAbsoluteUrl(
          `/${collectionConfig?.slug === 'categories' ? 'category' : 'product'}/${doc?.slug || ''}`,
        ),
    }),
    ...(process.env.BLOB_READ_WRITE_TOKEN
      ? [
          vercelBlobStorage({
            collections: {
              media: true,
            },
            token: process.env.BLOB_READ_WRITE_TOKEN,
          }),
        ]
      : []),
  ],
})
