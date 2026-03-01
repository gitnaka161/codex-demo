import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

type Point = {
  x: number
  y: number
}

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

const GRID_SIZE = 20
const TICK_MS = 120
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }]
const INITIAL_DIRECTION: Direction = 'RIGHT'

const OPPOSITE_DIRECTIONS: Record<Direction, Direction> = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT',
}

const DIRECTION_VECTORS: Record<Direction, Point> = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 },
}

const getRandomFood = (snake: Point[]): Point => {
  while (true) {
    const point = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    }
    if (!snake.some((segment) => segment.x === point.x && segment.y === point.y)) {
      return point
    }
  }
}

function App() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE)
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION)
  const [pendingDirection, setPendingDirection] = useState<Direction>(INITIAL_DIRECTION)
  const [food, setFood] = useState<Point>(() => getRandomFood(INITIAL_SNAKE))
  const [isGameOver, setIsGameOver] = useState(false)

  const restartGame = useCallback(() => {
    setSnake(INITIAL_SNAKE)
    setDirection(INITIAL_DIRECTION)
    setPendingDirection(INITIAL_DIRECTION)
    setFood(getRandomFood(INITIAL_SNAKE))
    setIsGameOver(false)
  }, [])

  const changeDirection = useCallback((nextDirection: Direction) => {
    setPendingDirection((currentPending) =>
      OPPOSITE_DIRECTIONS[currentPending] === nextDirection ? currentPending : nextDirection,
    )
  }, [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      const directionByKey: Record<string, Direction> = {
        arrowup: 'UP',
        w: 'UP',
        arrowdown: 'DOWN',
        s: 'DOWN',
        arrowleft: 'LEFT',
        a: 'LEFT',
        arrowright: 'RIGHT',
        d: 'RIGHT',
      }

      if (key === 'r') {
        restartGame()
        return
      }

      const nextDirection = directionByKey[key]
      if (!nextDirection) {
        return
      }

      event.preventDefault()
      changeDirection(nextDirection)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [changeDirection, restartGame])

  useEffect(() => {
    if (isGameOver) {
      return
    }

    const timer = window.setInterval(() => {
      setSnake((currentSnake) => {
        const activeDirection =
          OPPOSITE_DIRECTIONS[direction] === pendingDirection ? direction : pendingDirection
        const vector = DIRECTION_VECTORS[activeDirection]
        const head = currentSnake[0]
        const nextHead = {
          x: head.x + vector.x,
          y: head.y + vector.y,
        }

        setDirection(activeDirection)
        const ateFood = nextHead.x === food.x && nextHead.y === food.y

        const isOutOfBounds =
          nextHead.x < 0 ||
          nextHead.x >= GRID_SIZE ||
          nextHead.y < 0 ||
          nextHead.y >= GRID_SIZE
        const collisionTarget = ateFood ? currentSnake : currentSnake.slice(0, -1)
        const hitsSelf = collisionTarget.some(
          (segment) => segment.x === nextHead.x && segment.y === nextHead.y,
        )
        if (isOutOfBounds || hitsSelf) {
          setIsGameOver(true)
          return currentSnake
        }

        const nextSnake = [nextHead, ...currentSnake]
        if (!ateFood) {
          nextSnake.pop()
        } else {
          setFood(getRandomFood(nextSnake))
        }
        return nextSnake
      })
    }, TICK_MS)

    return () => window.clearInterval(timer)
  }, [direction, food.x, food.y, isGameOver, pendingDirection])

  const score = snake.length - 1

  const cells = useMemo(() => {
    const snakeSet = new Set(snake.map((segment) => `${segment.x},${segment.y}`))
    return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, index) => {
      const x = index % GRID_SIZE
      const y = Math.floor(index / GRID_SIZE)
      const key = `${x},${y}`
      const isHead = snake[0].x === x && snake[0].y === y
      const isSnake = snakeSet.has(key)
      const isFood = food.x === x && food.y === y
      let className = 'cell'

      if (isFood) {
        className += ' food'
      } else if (isHead) {
        className += ' head'
      } else if (isSnake) {
        className += ' snake'
      }

      return <div key={key} className={className} />
    })
  }, [food.x, food.y, snake])

  return (
    <main className="app">
      <h1>Snake Game</h1>
      <div className="hud">
        <p>Score: {score}</p>
        <p>Move: WASD / Arrow Keys</p>
        <p>Restart: R</p>
      </div>
      <div className={`board ${isGameOver ? 'game-over' : ''}`}>{cells}</div>
      {isGameOver && (
        <div className="overlay">
          <p>Game Over</p>
          <p>Press R to Restart</p>
        </div>
      )}
      <div className="mobile-hint">
        <p>Keyboard controls only.</p>
      </div>
    </main>
  )
}

export default App
