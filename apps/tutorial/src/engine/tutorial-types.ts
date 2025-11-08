import type React from 'react'
import type { XPath } from '../utils/xpath-utils'

export type TutorialSelector = string | XPath

export type TutorialActionClick = {
  type: 'click'
  selector: TutorialSelector
  optional?: boolean
}

export type TutorialActionCustom = {
  type: 'custom'
  action: () => void
}

export type TutorialAction = TutorialActionClick | TutorialActionCustom

export type TutorialImage = {
  height: number
  src: string
}

/**
 * `TutorialStepConfig` defines the configuration for a single tutorial step.
 *
 * @property {string} title
 *   The header text to show for this step.
 *
 * @property {React.FC<void>} description
 *   A React functional component that renders the content of this tutorial step.
 *
 * @property {TutorialImage} [image]
 *   (Optional) An image to display within the step. Consists of `{ height: number, src: string }`.
 *
 * @property {string | XPath} [selector]
 *   (Optional) An XPath or string selector that points to the element of focus for this step.
 *
 * @property {TutorialAction[]} [before]
 *   (Optional) An array of actions (e.g., simulated clicks) to be performed before this step displays.
 *
 * @property {string} [link]
 *   (Optional) A URL to provide for additional information or related action.
 */
export type TutorialStepConfig = {
  /**
   * The header text to show for this step.
   */
  title: string
  /**
   * A React functional component that renders the content of this tutorial step.
   */
  description: React.FC<void>
  /**
   * (Optional) An image to display within the step. Consists of `{ height: number, src: string }`.
   */
  image?: TutorialImage
  /**
   * (Optional) A URL to provide for additional information or related action.
   */
  link?: string
  /**
   * (Optional) An XPath or string selector that points to the element of focus for this step.
   */
  selector?: TutorialSelector
  /**
   * (Optional) An array of actions (e.g., simulated clicks) to be performed before this step displays.
   */
  before?: TutorialAction[]
}
