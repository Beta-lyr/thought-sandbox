import { useEffect, useRef, useState } from 'react'

import {
  CHARACTERS,
  type CharacterId,
} from '@/experiments/mortal-journey-map/model/chronicleData'
import { MapCanvas } from '@/experiments/mortal-journey-map/render/MapCanvas'
import ChronicleHud from '@/experiments/mortal-journey-map/ui/ChronicleHud'

const ALL_CHARACTER_IDS = new Set<CharacterId>(
  CHARACTERS.map((character) => character.id),
)

export default function MortalJourneyMapExperiment() {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapCanvas | null>(null)

  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<1 | 2>(1)
  const [followTarget, setFollowTarget] = useState<
    CharacterId | 'overview' | 'free'
  >('hanli')
  const [visibleCharacters, setVisibleCharacters] =
    useState<ReadonlySet<CharacterId>>(ALL_CHARACTER_IDS)
  const [panelOpen, setPanelOpen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth >= 768,
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    const initialPanelOpen =
      typeof window !== 'undefined' && window.innerWidth >= 768

    const map = new MapCanvas(
      container,
      {
        progress: 0,
        playing: !reducedMotion,
        speed: 1,
        followTarget: 'hanli',
        visibleCharacters: ALL_CHARACTER_IDS,
        panelOpen: initialPanelOpen,
      },
      {
        onProgressChange: (nextProgress) => {
          setProgress(nextProgress)
          if (nextProgress >= 1) {
            setPlaying(false)
          }
        },
        onUserPan: () => {
          setFollowTarget('free')
        },
        onSelectCharacter: (id) => {
          setFollowTarget(id)
        },
      },
    )

    mapRef.current = map
    if (!reducedMotion) {
      queueMicrotask(() => setPlaying(true))
    }

    return () => {
      mapRef.current = null
      map.dispose()
    }
  }, [])

  useEffect(() => {
    mapRef.current?.updateOptions({
      playing,
      speed,
      followTarget,
      visibleCharacters,
      panelOpen,
    })
  }, [playing, speed, followTarget, visibleCharacters, panelOpen])

  function handleProgressChange(nextProgress: number) {
    setProgress(nextProgress)
    setPlaying(false)
    mapRef.current?.setProgress(nextProgress)
    mapRef.current?.updateOptions({
      playing: false,
      speed,
      followTarget,
      visibleCharacters,
      panelOpen,
    })
  }

  function handleTogglePlaying() {
    if (progress >= 0.999) {
      setProgress(0)
      setFollowTarget('hanli')
      setPlaying(true)
      mapRef.current?.setProgress(0)
      mapRef.current?.updateOptions({
        playing: true,
        speed,
        followTarget: 'hanli',
        visibleCharacters,
        panelOpen,
      })
      return
    }
    setPlaying((prev) => !prev)
  }

  function handleToggleSpeed() {
    setSpeed((prev) => (prev === 1 ? 2 : 1))
  }

  function handleChangeFollow(target: CharacterId | 'overview') {
    setFollowTarget(target)
    if (target !== 'overview') {
      setVisibleCharacters((prev) => {
        if (prev.has(target)) return prev
        const next = new Set(prev)
        next.add(target)
        return next
      })
    }
  }

  function handleToggleCharacterVisible(id: CharacterId) {
    if (id === 'hanli') return
    setVisibleCharacters((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <div className="relative flex min-h-screen w-full flex-1 flex-col bg-[#e5dcc8]">
      <h1 className="visually-hidden">凡人行迹图</h1>

      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full touch-none"
      />

      <ChronicleHud
        progress={progress}
        playing={playing}
        speed={speed}
        followTarget={followTarget}
        visibleCharacters={visibleCharacters}
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelOpen((prev) => !prev)}
        onProgressChange={handleProgressChange}
        onTogglePlaying={handleTogglePlaying}
        onToggleSpeed={handleToggleSpeed}
        onChangeFollow={handleChangeFollow}
        onToggleCharacterVisible={handleToggleCharacterVisible}
      />
    </div>
  )
}
