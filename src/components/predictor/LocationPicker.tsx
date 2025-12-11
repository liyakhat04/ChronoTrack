import { useEffect } from 'react'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import L from 'leaflet'

type Location = { lat: number; lng: number }

type LocationPickerProps = {
  value?: Location
  onChange: (value: Location) => void
}

const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})

function ClickHandler({ onChange }: { onChange: (loc: Location) => void }) {
  useMapEvents({
    click(e) {
      onChange({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  useEffect(() => {
    // ensure Leaflet works in dark mode by setting default icon
    L.Marker.prototype.options.icon = markerIcon
  }, [])

  return (
    <div className="h-64 overflow-hidden rounded-md border">
      <MapContainer
        center={value ? [value.lat, value.lng] : [28.6139, 77.209]}
        zoom={5}
        className="h-full w-full"
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <ClickHandler onChange={onChange} />
        {value && <Marker position={[value.lat, value.lng]} />}
      </MapContainer>
    </div>
  )
}

