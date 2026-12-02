import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { construirPerfil } from '../utils/perfil'

const ALTO = 420

export default function Visor3D({ datos, pararse = false, titulo = 'Sólido de revolución (3D)' }) {
  const contenedor = useRef(null)
  const rendererRef = useRef(null)
  const materialRef = useRef(null)
  const mallaRef = useRef(false)
  const [malla, setMalla] = useState(false)

  useEffect(() => {
    const el = contenedor.current
    let perfil
    try {
      perfil = construirPerfil(datos)
    } catch {
      return undefined
    }

    const escena = new THREE.Scene()
    escena.background = new THREE.Color(0xf5efe4)

    const camara = new THREE.PerspectiveCamera(45, el.clientWidth / ALTO, 0.1, 100)
    camara.position.set(5, 4, 7)

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(el.clientWidth, ALTO)
    el.appendChild(renderer.domElement)
    rendererRef.current = renderer

    escena.add(new THREE.AmbientLight(0xffffff, 0.7))
    const luz1 = new THREE.DirectionalLight(0xffffff, 1.1)
    luz1.position.set(5, 8, 6)
    escena.add(luz1)
    const luz2 = new THREE.DirectionalLight(0xffffff, 0.5)
    luz2.position.set(-5, -3, -4)
    escena.add(luz2)

    // Sólido: se gira el perfil alrededor del eje Y (LatheGeometry)
    const pts = perfil.puntos.map(([rho, axial]) => new THREE.Vector2(rho, axial))
    const geo = new THREE.LatheGeometry(pts, 96)
    geo.computeBoundingBox()
    const cy = (geo.boundingBox.min.y + geo.boundingBox.max.y) / 2
    geo.translate(0, -cy, 0)
    const ejeVertical = perfil.vertical || pararse
    if (!ejeVertical) geo.rotateZ(-Math.PI / 2)   // el eje de giro queda horizontal
    geo.computeBoundingBox()
    const tam = new THREE.Vector3()
    geo.boundingBox.getSize(tam)
    const escala = 4 / Math.max(tam.x, tam.y, tam.z, 1e-9)

    const material = new THREE.MeshStandardMaterial({
      color: 0x7b1e2e,
      roughness: 0.45,
      metalness: 0.1,
      side: THREE.DoubleSide,
      wireframe: mallaRef.current,
    })
    materialRef.current = material
    const solido = new THREE.Mesh(geo, material)
    solido.scale.setScalar(escala)
    escena.add(solido)

    // Eje de giro (línea roja)
    const L = ((ejeVertical ? tam.y : tam.x) * escala) / 2 + 0.9
    const puntosEje = ejeVertical
      ? [new THREE.Vector3(0, -L, 0), new THREE.Vector3(0, L, 0)]
      : [new THREE.Vector3(-L, 0, 0), new THREE.Vector3(L, 0, 0)]
    const geoEje = new THREE.BufferGeometry().setFromPoints(puntosEje)
    const matEje = new THREE.LineBasicMaterial({ color: 0xc2851a })
    escena.add(new THREE.Line(geoEje, matEje))

    const controles = new OrbitControls(camara, renderer.domElement)
    controles.enableDamping = true

    let frame
    const animar = () => {
      frame = requestAnimationFrame(animar)
      controles.update()
      renderer.render(escena, camara)
    }
    animar()

    const observador = new ResizeObserver(() => {
      const w = el.clientWidth
      camara.aspect = w / ALTO
      camara.updateProjectionMatrix()
      renderer.setSize(w, ALTO)
    })
    observador.observe(el)

    return () => {
      cancelAnimationFrame(frame)
      observador.disconnect()
      controles.dispose()
      geo.dispose()
      material.dispose()
      geoEje.dispose()
      matEje.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement)
    }
  }, [datos, pararse])

  const alternarMalla = (e) => {
    const valor = e.target.checked
    setMalla(valor)
    mallaRef.current = valor
    if (materialRef.current) materialRef.current.wireframe = valor
  }

  const guardarPNG = () => {
    if (!rendererRef.current) return
    const enlace = document.createElement('a')
    enlace.href = rendererRef.current.domElement.toDataURL('image/png')
    enlace.download = 'solido-3d.png'
    enlace.click()
  }

  return (
    <section className="panel">
      <h2>{titulo}</h2>
      <div ref={contenedor} className="visor3d" />
      <div className="controles3d">
        <label className="check">
          <input type="checkbox" checked={malla} onChange={alternarMalla} />
          Ver malla
        </label>
        <button type="button" className="secundario" onClick={guardarPNG}>
          Guardar imagen PNG
        </button>
        <span className="ayuda">Arrastra para girar y usa la rueda para acercar. La línea roja es el eje de giro.</span>
      </div>
    </section>
  )
}