import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { createRemoteLinkStep } from "@medusajs/medusa/core-flows"
import { Modules } from "@medusajs/framework/utils"
import createDigitalProductStep from "./steps/create-digital-product"
import createDigitalProductMediasStep, {
  CreateDigitalProductMediaInput,
} from "./steps/create-digital-product-medias"
import { DIGITAL_PRODUCT_MODULE } from "../../modules/digital-product"

export type AttachDigitalProductWorkflowInput = {
  variant_id: string
  name: string
  medias: Omit<CreateDigitalProductMediaInput, "digital_product_id">[]
}

const attachDigitalProductWorkflow = createWorkflow(
  "attach-digital-product",
  (input: AttachDigitalProductWorkflowInput) => {
    const { digital_product } = createDigitalProductStep(
      transform(input, (data) => ({
        name: data.name,
      }))
    )

    const { digital_product_medias } = createDigitalProductMediasStep(
      transform({ input, digital_product }, (data) => ({
        medias: data.input.medias.map((media) => ({
          ...media,
          digital_product_id: data.digital_product.id,
        })),
      }))
    )

    createRemoteLinkStep([
      {
        [DIGITAL_PRODUCT_MODULE]: {
          digital_product_id: digital_product.id,
        },
        [Modules.PRODUCT]: {
          product_variant_id: input.variant_id,
        },
      },
    ])

    return new WorkflowResponse(
      transform({ digital_product, digital_product_medias }, (data) => ({
        digital_product: {
          ...data.digital_product,
          medias: data.digital_product_medias,
        },
      }))
    )
  }
)

export default attachDigitalProductWorkflow
