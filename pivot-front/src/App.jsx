import { useRef, useEffect } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css';
import './App.css'

function App() {
  const mapRef = useRef()
  const mapContainerRef = useRef()

  useEffect(() => {
    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;
    
    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      center: [-97.96117, 20.2761], 
      zoom: 13.6
    });

    return () => {
      mapRef.current.remove()
    }
  }, [])

  return (
    <section className="map-section-wrapper">
      <div id='map-container' ref={mapContainerRef}/>
    </section>
  )
}

export default App