import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import createDigitalProductOrderWorkflow from "../../../../../workflows/create-digital-product-order"

const STATUS_OK_PAYMENT_ERRORS = [
  MedusaError.Types.PAYMENT_AUTHORIZATION_ERROR,
  MedusaError.Types.PAYMENT_REQUIRES_MORE_ERROR,
]

/**
 * Complete a cart and create the digital-product order records in one
 * workflow. Payment problems are returned as `{ type: "cart" }` so the
 * storefront can ask the buyer to retry, mirroring Medusa's built-in
 * cart completion route; other failures keep their status.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const cartId = req.params.id

  const { errors, result, transaction } =
    await createDigitalProductOrderWorkflow(req.scope).run({
      input: {
        cart_id: cartId,
      },
      throwOnError: false,
    })

  if (!transaction.hasFinished()) {
    throw new MedusaError(
      MedusaError.Types.CONFLICT,
      "Cart is already being completed by another request"
    )
  }

  const firstError = errors?.[0]?.error as MedusaError | undefined

  if (firstError) {
    const isPaymentError = STATUS_OK_PAYMENT_ERRORS.includes(
      firstError.type as never
    )

    if (!isPaymentError) {
      throw firstError
    }

    let cart: unknown = null

    try {
      const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
      const { data } = await query.graph({
        entity: "cart",
        fields: [
          "id",
          "email",
          "currency_code",
          "total",
          "subtotal",
          "item_subtotal",
          "item_total",
          "shipping_total",
          "tax_total",
          "items.id",
          "items.title",
          "items.product_id",
          "items.variant_id",
          "items.quantity",
          "items.unit_price",
          "payment_collection.id",
          "payment_collection.status",
        ],
        filters: { id: cartId },
      })

      cart = data[0] ?? null
    } catch {
      cart = null
    }

    res.status(200).json({
      type: "cart",
      cart,
      error: {
        message: firstError.message,
        name: firstError.name,
        type: firstError.type,
      },
    })
    return
  }

  if (!result?.order) {
    throw new MedusaError(
      MedusaError.Types.CONFLICT,
      "Cart could not be completed. Try again."
    )
  }

  res.status(200).json({
    type: "order",
    order: result.order,
    digital_product_order: result.digital_product_order ?? null,
  })
}
