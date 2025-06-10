import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Plane, Sky, PerspectiveCamera } from '@react-three/drei'
import { Model } from './Model'
import './App.css'

// Camera configurations for different perspectives
const cameraConfigs = {
  front: { position: [0, 2, 8], name: 'Front View' },
  back: { position: [0, 2, -8], name: 'Back View' },
  left: { position: [-8, 2, 0], name: 'Left View' },
  right: { position: [8, 2, 0], name: 'Right View' },
  top: { position: [0, 10, 0], name: 'Top View' },
  diagonal: { position: [5, 5, 5], name: 'Diagonal View' }
}

function Scene({ cameraKey = 'diagonal' }) {
  const config = cameraConfigs[cameraKey]

  return (
    <>
      {/* Sky Background */}
      <Sky
        distance={450000}
        sunPosition={[0, 1, 0]}
        inclination={0}
        azimuth={0.25}
      />

      {/* Enhanced Lighting */}
      <ambientLight intensity={0.8} />
      <directionalLight
        position={[10, 10, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      {/* Ground Plane */}
      <Plane args={[10, 10]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#f0f0f0" />
      </Plane>

      {/* 3D Model */}
      <Suspense fallback={null}>
        <Model scale={1} position={[0, 0.5, 0]} castShadow />
      </Suspense>

      {/* Camera Controls */}
      <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
    </>
  )
}

function App() {
  const [hasOpenedTabs, setHasOpenedTabs] = useState(false)

  // Get camera view from URL parameters
  const urlParams = new URLSearchParams(window.location.search)
  const cameraView = urlParams.get('camera') || 'diagonal'
  const config = cameraConfigs[cameraView] || cameraConfigs.diagonal

  // Function to open all camera views in separate tabs
  const openAllCameraViews = () => {
    const baseUrl = window.location.origin + window.location.pathname
    Object.keys(cameraConfigs).forEach(cameraKey => {
      if (cameraKey !== cameraView) { // Don't open current view again
        const url = `${baseUrl}?camera=${cameraKey}`
        window.open(url, `_blank_${cameraKey}`)
      }
    })
    setHasOpenedTabs(true)
  }

  // Auto-open tabs on first load (only for the main view)
  useEffect(() => {
    if (!hasOpenedTabs && cameraView === 'diagonal') {
      const timer = setTimeout(() => {
        openAllCameraViews()
      }, 1000) // Delay to ensure main view loads first

      return () => clearTimeout(timer)
    }
  }, [hasOpenedTabs, cameraView])

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      {/* Camera View Label */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        zIndex: 1000,
        background: 'rgba(0,0,0,0.7)',
        color: 'white',
        padding: '10px 15px',
        borderRadius: '5px',
        fontFamily: 'Arial, sans-serif',
        fontSize: '14px'
      }}>
        {config.name}
      </div>

      {/* Open All Views Button */}
      {!hasOpenedTabs && cameraView === 'diagonal' && (
        <button
          onClick={openAllCameraViews}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            zIndex: 1000,
            background: '#646cff',
            color: 'white',
            border: 'none',
            padding: '10px 15px',
            borderRadius: '5px',
            cursor: 'pointer',
            fontFamily: 'Arial, sans-serif',
            fontSize: '14px'
          }}
        >
          Open All Camera Views
        </button>
      )}

      <Canvas
        camera={{ position: config.position, fov: 60 }}
        shadows
      >
        <Scene cameraKey={cameraView} />
      </Canvas>
    </div>
  )
}

export default App
