import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import DigitalProductModuleService from "../../../modules/digital-product/service"
import { DIGITAL_PRODUCT_MODULE } from "../../../modules/digital-product"
import { OrderStatus } from "../../../modules/digital-product/types"

export type CreateDigitalProductOrderStepInput = {
  items: {
    variant?: {
      digital_product?: { id: string } | null
    } | null
  }[]
}

const createDigitalProductOrderStep = createStep(
  "create-digital-product-order-step",
  async ({ items }: CreateDigitalProductOrderStepInput, { container }) => {
    const digitalProductModuleService: DigitalProductModuleService =
      container.resolve(DIGITAL_PRODUCT_MODULE)

    // A cart can contain several licenses of the same beat only through
    // separate line items; keep the link rows unique.
    const digitalProductIds = Array.from(
      new Set(
        items
          .map((item) => item.variant?.digital_product?.id)
          .filter((id): id is string => Boolean(id))
      )
    )

    const digitalProductOrder =
      await digitalProductModuleService.createDigitalProductOrders({
        status: OrderStatus.PENDING,
        products: digitalProductIds,
      })

    return new StepResponse(
      { digital_product_order: digitalProductOrder },
      { digital_product_order: digitalProductOrder }
    )
  },
  async (data, { container }) => {
    if (!data) {
      return
    }

    const digitalProductModuleService: DigitalProductModuleService =
      container.resolve(DIGITAL_PRODUCT_MODULE)

    await digitalProductModuleService.deleteDigitalProductOrders(
      data.digital_product_order.id
    )
  }
)

export default createDigitalProductOrderStep
