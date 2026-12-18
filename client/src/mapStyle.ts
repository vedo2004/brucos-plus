// DORM-03, DORM-07: map style "<style name>" by <author>, Snazzy Maps
// https://snazzymaps.com/style/<number>/<name>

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