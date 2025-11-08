import type React from 'react'
import { forwardRef, useEffect } from 'react'
import type { TutorialImage } from './engine/tutorial-types'

type TutorialStepProps = {
  step: number
  totalSteps: number
  title: string
  description: React.ReactNode
  link?: string
  image?: TutorialImage
  onNext: () => void
  onClose: () => void
}

export const TutorialStep = forwardRef<HTMLDivElement, TutorialStepProps>(
  ({ step, totalSteps, title, description, link, image, onNext, onClose }, ref) => {
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose()
        } else if (e.key === 'ArrowRight') {
          onNext()
        }
      }
      window.addEventListener('keydown', handleKeyDown)
      return () => window.removeEventListener('keydown', handleKeyDown)
    }, [onClose, onNext])

    return (
      <div ref={ref} className="driver-popover">
        {image && (
          <img
            src={image.src}
            alt="Step visual"
            className="driver-popover-image"
            style={{ height: image.height, width: '100%' }}
          />
        )}

        <div className="driver-popover-content">
          <div className="driver-popover-title">
            <h2 className="popover-title">{title}</h2>
          </div>

          <div className="driver-popover-description">{description}</div>

          {link && (
            <a href={link} target="_blank" className="driver-popover-learn-more-link">
              Learn more
            </a>
          )}

          <div className="driver-popover-footer">
            <div className="driver-popover-progress-text">
              {step} <span className="text-foreground">/</span> {totalSteps}
            </div>

            <div className="driver-popover-navigation-btns driver-popover-navigation-btns-hint">
              <button type="button" className="driver-popover-next-btn" onClick={onNext}>
                {step < totalSteps ? 'Continue' : 'Finish'}
              </button>
            </div>
          </div>

          {step < totalSteps && (
            <div className="tutorial-opt-out-container">
              <button type="button" className="tutorial-opt-out-button" onClick={onClose}>
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    )
  },
)

TutorialStep.displayName = 'TutorialStep'
