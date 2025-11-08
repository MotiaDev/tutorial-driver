import type { TutorialEngineReturn } from './hooks/use-tutorial-engine'
import { TutorialStep } from './tutorial-step'

type TutorialProps = {
  engine: TutorialEngineReturn
  onNext?: (currentStep: number, nextStep: number) => void
  onClose?: (currentStep: number) => void
}

export const Tutorial = (props: TutorialProps) => {
  const { engine } = props

  const onNext = async () => {
    const currentStep = engine.currentStepRef.current
    const nextStep = currentStep + 1

    await engine.moveStep(nextStep)

    if (engine.currentStep === engine.totalSteps) {
      props.onNext?.(currentStep, nextStep)
    } else {
      props.onNext?.(currentStep, nextStep)
    }
  }

  const onClose = () => {
    engine.onClose()
    props.onClose?.(engine.currentStepRef.current)
  }

  return (
    <div>
      <div className="backdrop-container" />

      <div className="highlighter-container" ref={engine.highlighterRef} />

      <TutorialStep
        ref={engine.ref}
        step={engine.currentStep}
        totalSteps={engine.totalSteps}
        title={engine.title}
        description={engine.description}
        link={engine.link}
        image={engine.image}
        onNext={onNext}
        onClose={onClose}
      />
    </div>
  )
}
