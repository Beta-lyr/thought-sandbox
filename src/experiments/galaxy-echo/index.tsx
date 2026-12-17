import { useEffect, useRef, useState } from 'react'

import {
  DEFAULT_LOOKBACK_YEARS,
  OBSERVER_PRESETS,
  type ObserverPresetId,
} from '@/experiments/galaxy-echo/model/galaxyModel'
import { GalaxyScene } from '@/experiments/galaxy-echo/render/GalaxyScene'
import GalaxyEchoHud from '@/experiments/galaxy-echo/ui/GalaxyEchoHud'

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

export default function GalaxyEchoExperiment() {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<GalaxyScene | null>(null)

  const [years, setYears] = useState(DEFAULT_LOOKBACK_YEARS)
  const [playing, setPlaying] = useState(false)
  const [activePresetId, setActivePresetId] = useState<
    ObserverPresetId | 'custom'
  >('solar')
  const [webglUnavailable, setWebglUnavailable] = useState(
    () => typeof window !== 'undefined' && !supportsWebGL(),
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container || webglUnavailable) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches

    let scene: GalaxyScene
    try {
      scene = new GalaxyScene(container, {
        onYearsChange: (nextYears) => setYears(nextYears),
        onObserverMoved: () => {
          setActivePresetId('custom')
          setYears(0)
          sceneRef.current?.setLookbackYears(0)
          if (!reducedMotion) {
            sceneRef.current?.setPlaying(true)
            setPlaying(true)
          }
        },
        onContextLost: () => {
          setPlaying(false)
          setWebglUnavailable(true)
        },
      })
    } catch {
      queueMicrotask(() => setWebglUnavailable(true))
      return
    }

    sceneRef.current = scene
    if (!reducedMotion) {
      scene.setPlaying(true)
      // 同步自动播放状态到 UI（仅初始化一次）
      queueMicrotask(() => setPlaying(true))
    }

    return () => {
      sceneRef.current = null
      scene.dispose()
    }
  }, [webglUnavailable])

  function handleYearsChange(nextYears: number) {
    setYears(nextYears)
    setPlaying(false)
    sceneRef.current?.setPlaying(false)
    sceneRef.current?.setLookbackYears(nextYears)
  }

  function handleTogglePlaying() {
    setPlaying((prev) => {
      const next = !prev
      sceneRef.current?.setPlaying(next)
      return next
    })
  }

  function handleSelectPreset(id: ObserverPresetId) {
    const preset = OBSERVER_PRESETS.find((item) => item.id === id)
    if (!preset) return

    setActivePresetId(id)
    setYears(0)
    sceneRef.current?.setObserverPosition(preset.x, preset.z)
    sceneRef.current?.setLookbackYears(0)

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (!reducedMotion) {
      sceneRef.current?.setPlaying(true)
      setPlaying(true)
    }
  }

  function handleResetView() {
    sceneRef.current?.resetView()
  }

  if (webglUnavailable) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#07090d] px-5 py-20">
        <div className="w-full max-w-md border border-rule bg-surface p-7">
          <p className="font-mono text-xs text-brass">WEBGL UNAVAILABLE</p>
          <h1 className="mt-4 font-serif text-2xl font-medium text-ink">
            星河回响需要 WebGL 支持
          </h1>
          <p className="mt-3 text-sm leading-7 text-ink-muted">
            当前浏览器环境未能初始化三维渲染上下文，可能已禁用硬件加速或显卡上下文丢失。
            你可以尝试刷新页面或更换支持 WebGL 的现代浏览器。
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex min-h-screen w-full flex-1 flex-col bg-[#07090d]">
      <h1 className="visually-hidden">星河回响</h1>

      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full touch-none"
      />

      <GalaxyEchoHud
        years={years}
        playing={playing}
        activePresetId={activePresetId}
        onYearsChange={handleYearsChange}
        onTogglePlaying={handleTogglePlaying}
        onSelectPreset={handleSelectPreset}
        onResetView={handleResetView}
      />
    </div>
  )
}
