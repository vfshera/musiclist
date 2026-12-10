import {
  AbstractNotificationProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import type {
  Logger,
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types"
import nodemailer, { type Transporter } from "nodemailer"

type SmtpOptions = {
  host: string
  port: number
  secure: boolean
  user?: string
  pass?: string
  from: string
}

type InjectedDependencies = {
  logger: Logger
}

export enum Templates {
  DIGITAL_ORDER = "digital-order",
}

type DigitalOrderTemplateData = {
  order: {
    id: string
    display_id: number
  }
  download_page_url: string
  items: Array<{
    name: string
    filename: string
  }>
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

function renderDigitalOrder(data: DigitalOrderTemplateData): {
  subject: string
  html: string
  text: string
} {
  const items = data.items
    .map(
      (item) =>
        `<li><strong>${escapeHtml(item.name)}</strong> &mdash; ${escapeHtml(
          item.filename
        )}</li>`
    )
    .join("")

  return {
    subject: `Your Musiclist order #${data.order.display_id}`,
    html: `
      <div style="font-family: system-ui, sans-serif; line-height: 1.6; color: #111;">
        <h1 style="font-size: 20px;">Thanks for your order</h1>
        <p>Your downloads are ready:</p>
        <ul>${items}</ul>
        <p>
          <a href="${escapeHtml(data.download_page_url)}"
             style="display: inline-block; padding: 10px 18px; background: #111; color: #fff; text-decoration: none; border-radius: 6px;">
            Open your downloads
          </a>
        </p>
        <p style="color: #555; font-size: 14px;">
          You will need order ID <code>${escapeHtml(data.order.id)}</code> and the
          email address used at checkout to access the files. The link expires for security.
        </p>
      </div>
    `.trim(),
    text: [
      "Thanks for your order",
      "",
      "Your downloads are ready:",
      ...data.items.map((item) => `- ${item.name} (${item.filename})`),
      "",
      `Open your downloads: ${data.download_page_url}`,
      "",
      `Order ID: ${data.order.id}`,
    ].join("\n"),
  }
}

const templates: Record<
  Templates,
  (data: unknown) => { subject: string; html: string; text: string }
> = {
  [Templates.DIGITAL_ORDER]: (data) =>
    renderDigitalOrder(data as DigitalOrderTemplateData),
}

class SmtpNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "notification-smtp"

  protected logger_: Logger
  protected options_: SmtpOptions
  protected transporter_: Transporter

  constructor({ logger }: InjectedDependencies, options: SmtpOptions) {
    super()

    this.logger_ = logger
    this.options_ = options
    this.transporter_ = nodemailer.createTransport({
      host: options.host,
      port: options.port,
      secure: options.secure,
      auth: options.user
        ? { user: options.user, pass: options.pass }
        : undefined,
    })
  }

  static validateOptions(options: Record<string, unknown>) {
    if (!options.host) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Option `host` is required in the SMTP provider's options."
      )
    }
    if (!options.from) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Option `from` is required in the SMTP provider's options."
      )
    }
  }

  async send(
    notification: ProviderSendNotificationDTO
  ): Promise<ProviderSendNotificationResultsDTO> {
    const templateName = notification.template as Templates | undefined
    const render = templateName ? templates[templateName] : undefined

    if (!render) {
      this.logger_.error(
        `No email template found for "${notification.template}". Valid templates: ${Object.values(
          Templates
        ).join(", ")}`
      )
      return {}
    }

    const { subject, html, text } = render(notification.data)

    const info = await this.transporter_.sendMail({
      from: this.options_.from,
      to: notification.to,
      subject,
      html,
      text,
    })

    return { id: info.messageId }
  }
}

export default SmtpNotificationProviderService
