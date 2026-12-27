// DORM-03, DORM-07: map style "Muted Blue" by Anonymous, Snazzy Maps
// https://snazzymaps.com/style/83/muted-blue

export const MAP_STYLE: google.maps.MapTypeStyle[] =

[
    {
        "featureType": "all",
        "stylers": [
            {
                "saturation": 0
            },
            {
                "hue": "#e7ecf0"
            }
        ]
    },
    {
        "featureType": "road",
        "stylers": [
            {
                "saturation": -70
            }
        ]
    },
    {
        "featureType": "transit",
        "stylers": [
            {
                "visibility": "off"
            }
        ]
    },
    {
        "featureType": "poi",
        "stylers": [
            {
                "visibility": "off"
            }
        ]
    },
    {
        "featureType": "water",
        "stylers": [
            {
                "visibility": "simplified"
            },
            {
                "saturation": -60
            }
        ]
    }
]

// The faculty marker: a filled circle, so it looks different from the dorm pins.
// Colors are written here because Google draws markers itself, where CSS variables don't
// reach (the one exception to "colors only through the theme").
export const FACULTY_MARKER: google.maps.Symbol = {
  path: 'M -9 0 a 9 9 0 1 0 18 0 a 9 9 0 1 0 -18 0', // a circle with radius 9
  fillColor: '#1d3557',
  fillOpacity: 1,
  strokeColor: '#ffffff',
  strokeWeight: 3,
}

// UI-11: the map in dark mode. Our own style, in the colors of the dark theme (index.css).
// Same as the light one: no shops, no public transport.
export const DARK_MAP_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: 'geometry', stylers: [{ color: '#172033' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#a8b5c7' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b1120' }] },
  { featureType: 'administrative', elementType: 'geometry.stroke', stylers: [{ color: '#3b4a63' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#14251f' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#33415a' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#4a5d7e' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0c2f52' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
]
