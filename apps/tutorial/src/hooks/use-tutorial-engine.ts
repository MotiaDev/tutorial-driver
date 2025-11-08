import type React from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { TutorialImage, TutorialStepConfig } from '../engine/tutorial-types'
import { waitForElementByXPath } from '../utils/tutorial-utils'

type TutorialEngineProps = {
  steps: TutorialStepConfig[]
}

export type TutorialEngineReturn = {
  ref: React.RefObject<HTMLDivElement | null>
  highlighterRef: React.RefObject<HTMLDivElement | null>
  title: string
  description: React.ReactNode
  image: TutorialImage | undefined
  link: string | undefined
  currentStep: number
  totalSteps: number
  onOpen: () => void
  onClose: () => void
  moveStep: (stepNumber: number) => Promise<void>
  currentStepRef: React.RefObject<number>
}

export const useTutorialEngine = ({ steps }: TutorialEngineProps): TutorialEngineReturn => {
  const ref = useRef<HTMLDivElement>(null)
  const highlighterRef = useRef<HTMLDivElement>(null)
  const targetElementRef = useRef<HTMLElement | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState<React.ReactNode | undefined>(undefined)
  const [image, setImage] = useState<TutorialImage | undefined>(undefined)
  const [link, setLink] = useState<string | undefined>(undefined)
  const [currentStep, setCurrentStep] = useState(0)
  const [totalSteps, setTotalSteps] = useState(steps.length)

  const loading = useRef(false)
  const currentStepRef = useRef(0)

  const moveComponent = useCallback((x: number, y: number) => {
    if (ref.current) {
      ref.current.style.position = 'absolute'
      ref.current.style.left = `${x}px`
      ref.current.style.top = `${y}px`
    }
  }, [])

  const onClose = useCallback(() => {
    if (ref.current?.parentElement) {
      ref.current.parentElement.style.transition = 'opacity 0.3s ease-out'
      ref.current.parentElement.style.opacity = '0'
      localStorage.setItem('motia-tutorial-closed', 'true')

      setTimeout(() => {
        if (ref.current?.parentElement) {
          ref.current.parentElement.style.display = 'none'
        }
      }, 300)
    }
  }, [])

  const positionElement = useCallback(() => {
    const container = ref.current

    if (!container) return

    const { height, width } = container.getBoundingClientRect()

    if (targetElementRef.current) {
      if (highlighterRef.current) {
        const { top, left, width, height } = targetElementRef.current.getBoundingClientRect()
        highlighterRef.current.style.top = `${top - 0}px`
        highlighterRef.current.style.left = `${left - 0}px`
        highlighterRef.current.style.width = `${width + 0}px`
        highlighterRef.current.style.height = `${height + 0}px`
      }

      const targetRect = targetElementRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - targetRect.bottom
      const spaceAbove = targetRect.top
      const spaceRight = window.innerWidth - targetRect.right
      const spaceLeft = targetRect.left

      // Helper function to adjust horizontal position within viewport bounds
      const adjustHorizontalPosition = (x: number) => {
        // this is important to avoid the tutorial from overflowing at far left or right
        return Math.max(20, Math.min(x, window.innerWidth - width - 20))
      }

      // Try to position below first
      if (spaceBelow >= height + 20) {
        const x = targetRect.left + targetRect.width / 2 - width / 2
        moveComponent(adjustHorizontalPosition(x), targetRect.bottom + 20)
      }
      // Try above if not enough space below
      else if (spaceAbove >= height + 20) {
        const x = targetRect.left + targetRect.width / 2 - width / 2
        moveComponent(adjustHorizontalPosition(x), targetRect.top - height - 20)
      }
      // Try right side
      else if (spaceRight >= width + 20) {
        moveComponent(targetRect.right + 20, targetRect.top + targetRect.height / 2 - height / 2)
      }
      // Try left side
      else if (spaceLeft >= width + 20) {
        moveComponent(targetRect.left - width - 20, targetRect.top + targetRect.height / 2 - height / 2)
      }
    } else {
      if (highlighterRef.current) {
        highlighterRef.current.style.top = '50%'
        highlighterRef.current.style.left = '50%'
        highlighterRef.current.style.width = '1px'
        highlighterRef.current.style.height = '1px'
      }
      // Fallback to center of screen
      moveComponent(window.innerWidth / 2 - width / 2, window.innerHeight / 2 - height / 2)
    }
  }, [moveComponent])

  const moveStep = useCallback(
    async (stepNumber: number) => {
      const container = ref.current

      if (container && !loading.current) {
        if (stepNumber >= steps.length) {
          onClose()
          return
        }

        if (container.parentElement) {
          container.style.transition = 'all 0.3s ease-in-out'
          container.parentElement.style.opacity = '1'
          container.parentElement.style.display = 'block'
        }

        loading.current = true
        currentStepRef.current = stepNumber

        const step = steps[stepNumber]

        // Run any before actions
        if (step.before) {
          for (const action of step.before) {
            if (action.type === 'click') {
              const selector = typeof action.selector === 'string' ? action.selector : action.selector.toString()
              const element = await waitForElementByXPath(selector, action.optional)

              if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                element.click()
                element.dispatchEvent(
                  new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'Enter', keyCode: 13 }),
                )
              }
            } else if (action.type === 'custom') {
              action.action()
            }
          }
        }

        setCurrentStep(stepNumber + 1)
        setTitle(step.title)
        setDescription(await step.description())
        setImage(step.image)
        setLink(step.link)

        const selector = typeof step.selector === 'string' ? step.selector : step.selector?.toString()

        if (selector) {
          const element = await waitForElementByXPath(selector).then((element) => {
            if (!element) {
              console.warn(`Element not found after maximum attempts: ${selector}`)
              return null
            }

            return element
          })

          targetElementRef.current = element
        } else {
          targetElementRef.current = null
        }

        setTimeout(() => positionElement(), 1)
        loading.current = false
      }
    },
    [onClose, steps, positionElement],
  )

  useEffect(() => {
    const container = ref.current

    if (container) {
      const parentElement = container.parentElement
      const removeListeners: VoidFunction[] = []

      if (parentElement) {
        parentElement.style.display = 'none'
        parentElement.addEventListener('resize', positionElement)
        parentElement.addEventListener('scroll', positionElement)

        removeListeners.push(() => parentElement.removeEventListener('resize', positionElement))
        removeListeners.push(() => parentElement.removeEventListener('scroll', positionElement))
      }

      window.addEventListener('resize', positionElement)
      removeListeners.push(() => window.removeEventListener('resize', positionElement))

      return () => removeListeners.forEach((removeListener) => removeListener())
    }
  }, [positionElement])

  useEffect(positionElement, [positionElement])

  const onOpen = useCallback(() => {
    const container = ref.current

    if (container?.parentElement) {
      setTotalSteps(steps.length)
      moveStep(0)
    }
  }, [moveStep, steps.length])

  return {
    ref,
    highlighterRef,
    title,
    description,
    image,
    link,
    currentStep,
    totalSteps,
    onOpen,
    onClose,
    moveStep,
    currentStepRef,
  }
}
