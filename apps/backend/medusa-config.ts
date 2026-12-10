import { loadEnv, defineConfig } from "@medusajs/framework/utils"
import { Agent as HttpsAgent } from "node:https"
import { lookup } from "node:dns"
import { NodeHttpHandler } from "@smithy/node-http-handler"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const forcePathStyle = process.env.S3_FORCE_PATH_STYLE === "true"

// Windows resolves `localhost` but not arbitrary `*.localhost` names in Node.
// Browsers and curl do, so keep the public S3 host in URLs and only route the
// TCP connection to loopback for dev endpoints.
const s3Hostname = process.env.S3_ENDPOINT
  ? new URL(process.env.S3_ENDPOINT).hostname
  : undefined
const s3Loopback =
  s3Hostname === "localhost" || s3Hostname?.endsWith(".localhost")

const loopbackLookup = (hostname: string, options: any, callback: any) => {
  if (hostname === s3Hostname) {
    if (options && typeof options === "object" && options.all) {
      callback(null, [{ address: "127.0.0.1", family: 4 }])
    } else {
      callback(null, "127.0.0.1", 4)
    }
    return
  }
  lookup(hostname, options, callback)
}

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || "supersecret",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret",
    },
  },
  modules: [
    {
      resolve: "./src/modules/digital-product",
    },
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/file-s3",
            id: "s3",
            options: {
              file_url: process.env.S3_FILE_URL,
              access_key_id: process.env.S3_ACCESS_KEY_ID,
              secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
              region: process.env.S3_REGION,
              bucket: process.env.S3_BUCKET,
              endpoint: process.env.S3_ENDPOINT,
              // Access is controlled by the bucket policy: public/* is readable,
              // private/* requires a presigned URL. Works with RustFS and AWS S3.
              acl: false,
              download_file_duration: 600,
              additional_client_config: {
                forcePathStyle,
                ...(s3Loopback
                  ? {
                      requestHandler: new NodeHttpHandler({
                        httpsAgent: new HttpsAgent({
                          lookup: loopbackLookup,
                          // Caddy's local CA is trusted by the browser but not
                          // by Node. Loopback-only and dev-only; never applied
                          // to a non-localhost S3 endpoint.
                          rejectUnauthorized: false,
                        }),
                      }),
                    }
                  : {}),
              },
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/fulfillment",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/fulfillment-manual",
            id: "manual",
          },
          {
            resolve: "./src/modules/digital-product-fulfillment",
            id: "digital",
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          {
            resolve: "./src/modules/notification-smtp",
            id: "smtp",
            options: {
              channels: ["email"],
              host: process.env.SMTP_HOST,
              port: Number(process.env.SMTP_PORT ?? 2525),
              secure: process.env.SMTP_SECURE === "true",
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
              from: process.env.SMTP_FROM,
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/caching",
      options: {
        providers: [
          {
            resolve: "@medusajs/caching-redis",
            id: "caching-redis",
            is_default: true,
            options: {
              redisUrl: process.env.REDIS_URL,
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/event-bus-redis",
      options: {
        redisUrl: process.env.REDIS_URL,
      },
    },
    {
      resolve: "@medusajs/medusa/workflow-engine-redis",
      options: {
        redis: {
          redisUrl: process.env.REDIS_URL,
        },
      },
    },
    {
      resolve: "@medusajs/medusa/locking",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/locking-redis",
            id: "locking-redis",
            is_default: true,
            options: {
              redisUrl: process.env.REDIS_URL,
            },
          },
        ],
      },
    },
  ],
})
