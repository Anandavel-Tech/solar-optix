// ═══════════════════════════════════════════════════════
//  SOLAR_OPTIX — useHouseScene React Hook
//  Manages Three.js scene lifecycle: mount, animate, resize, unmount.
// ═══════════════════════════════════════════════════════

import { useEffect } from 'react'
import * as THREE from 'three'
import { buildHouse } from '../three/buildHouse.js'

export function useHouseScene(mountRef, house, panels) {
  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const W = el.clientWidth
    const H = el.clientHeight

    // ── Scene ───────────────────────────────────────────
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0d1117)
    scene.fog = new THREE.FogExp2(0x0d1117, 0.010)

    // ── Camera ──────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 200)

    // ── Renderer ────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(W, H)
    renderer.shadowMap.enabled   = true
    renderer.shadowMap.type      = THREE.PCFSoftShadowMap
    renderer.toneMapping         = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.6
    el.appendChild(renderer.domElement)

    // ── Lighting ────────────────────────────────────────
    // Ambient — soft fill everywhere
    scene.add(new THREE.AmbientLight(0xffffff, 2.5))

    // Sun — primary key light
    const sun = new THREE.DirectionalLight(0xffffff, 2.8)
    sun.position.set(12, 28, 10)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left   = -25
    sun.shadow.camera.right  =  25
    sun.shadow.camera.top    =  25
    sun.shadow.camera.bottom = -25
    sun.shadow.camera.far    =  80
    scene.add(sun)

    // Fill — secondary diffuse
    const fill = new THREE.DirectionalLight(0xddeeff, 1.4)
    fill.position.set(-10, 10, 8)
    scene.add(fill)

    // Bounce — subtle ground bounce
    const bounce = new THREE.DirectionalLight(0xffffff, 0.8)
    bounce.position.set(0, -5, 0)
    scene.add(bounce)

    // Rim — cyan accent from side
    const rim = new THREE.PointLight(0x00e8d5, 0.6, 40)
    rim.position.set(-12, 10, -10)
    scene.add(rim)

    // ── Build House Geometry ─────────────────────────────
    buildHouse(scene, house, panels)

    // ── Camera Orbit ─────────────────────────────────────
    const TOTAL_H = house.floorHeight * house.floors
    const radius  = Math.max(house.length, house.width) * 2.6
    let angle = 0.55
    let animFrame

    // Collect solar meshes for emissive pulse animation
    const solarMeshes = scene.children.filter(
      (c) => c.isMesh && c.material?.emissive?.b > 0.6
    )

    const animate = () => {
      animFrame = requestAnimationFrame(animate)
      angle += 0.002
      camera.position.x = Math.cos(angle) * radius
      camera.position.z = Math.sin(angle) * radius
      camera.position.y = TOTAL_H * 1.45 + Math.sin(angle * 0.4) * 0.6
      camera.lookAt(0, TOTAL_H * 0.42, 0)

      // Pulse solar panel emissive glow
      const t = Date.now() * 0.001
      solarMeshes.forEach((m) => {
        if (m.material.emissiveIntensity != null) {
          m.material.emissiveIntensity = 0.70 + Math.sin(t * 1.8) * 0.25
        }
      })

      renderer.render(scene, camera)
    }
    animate()

    // ── Resize Handler ───────────────────────────────────
    const onResize = () => {
      if (!el) return
      const nw = el.clientWidth
      const nh = el.clientHeight
      camera.aspect = nw / nh
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh)
    }
    window.addEventListener('resize', onResize)

    // ── Cleanup ──────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animFrame)
      window.removeEventListener('resize', onResize)
      if (el.contains(renderer.domElement)) {
        el.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [house, panels]) // Re-build whenever house config or panel count changes
}
