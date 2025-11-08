import type { TutorialStepConfig } from '@motiadev/tutorial-driver'
import { Tutorial, useTutorialEngine, xpath } from '@motiadev/tutorial-driver'
import { useEffect } from 'react'

const steps: TutorialStepConfig[] = [
  {
    title: 'Test Tutorial',
    description: () => (
      <div>
        <p>
          Welcome to the tutorial! We're excited to have you here as you embark on a journey to explore the features and
          capabilities of our application.
        </p>
        <p>
          This guided experience is designed to help you get comfortable with the interface, understand key actions, and
          maximize your productivity. Whether you're a beginner or an experienced user, this tutorial will walk you
          through the essential steps and showcase helpful tips along the way.
        </p>
        <p>
          We encourage you to interact with each part, ask questions, and revisit this guide anytime you need a
          refresher.
        </p>
        <p>Let's get started and make the most of your learning experience!</p>
      </div>
    ),
  },
  {
    title: 'Vite Logo',
    description: () => (
      <div>
        <p>
          This section highlights the{' '}
          <a href="https://vite.dev" target="_blank" rel="noopener">
            Vite
          </a>{' '}
          Logo, which represents the build tool used to power this application.
        </p>
        <p>
          Vite offers a fast and efficient development environment, making it easier to build, test, and deploy modern
          web apps.
        </p>
        <p>
          Clicking on the Vite logo will take you to the official Vite documentation where you can learn more about its
          features, advantages, and how it enhances the developer experience.
        </p>
        <p>
          Take a moment to explore Vite if you're interested in fast module hot reloading and an optimized workflow!
        </p>
      </div>
    ),
    selector: xpath('img').attr('class', 'logo'),
  },
  {
    title: 'React Logo',
    description: () => (
      <div>
        <p>
          The{' '}
          <a href="https://react.dev" target="_blank" rel="noopener">
            React
          </a>{' '}
          Logo shown here represents the powerful JavaScript library used for building user interfaces in this
          application.
        </p>
        <p>
          React enables developers to create fast, interactive, and dynamic web experiences using a component-based
          architecture.
        </p>
        <p>
          Clicking the React logo will take you to the official React documentation, where you can explore its vast
          ecosystem, learn about features like hooks and state management, and discover best practices for developing
          scalable applications.
        </p>
        <p>
          Whether you're new to React or a seasoned developer, we encourage you to explore its documentation to get the
          most out of your development workflow!
        </p>
      </div>
    ),
    selector: xpath('img').attr('class', 'logo react'),
  },
  {
    title: 'A Counter button',
    description: () => (
      <div>
        <p>The Counter button is a simple button that increments a counter when clicked.</p>
        <p>Clicking the button will increment the counter by 1.</p>
      </div>
    ),
    selector: xpath('button').attr('class', 'btn-counter'),
  },
  {
    title: 'Clicking on the Counter button',
    description: () => (
      <div>
        <p>Clicking on the Counter button will increment the counter by 1.</p>
      </div>
    ),
    before: [{ type: 'click', selector: xpath('button').attr('class', 'btn-counter') }],
    selector: xpath('button').attr('class', 'btn-counter'),
  },
  {
    title: 'Start coding',
    description: () => (
      <div>
        <p>Clicking on the Start coding button will start the coding process.</p>
      </div>
    ),
    selector: xpath('p').textContains('Click on the Vite and React logos to learn more'),
  },
]

export const TestTutorial = () => {
  const engine = useTutorialEngine({ steps })

  useEffect(() => {
    const timeout = setTimeout(() => engine.onOpen(), 100)
    return () => clearTimeout(timeout)
  }, [engine.onOpen])

  return <Tutorial engine={engine} />
}
