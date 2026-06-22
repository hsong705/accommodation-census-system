import { ref } from 'vue'

export function useGeoLocation() {
  const locating = ref(false)
  const error = ref('')

  function getCurrentPosition() {
    error.value = ''
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      error.value = '当前浏览器不支持定位'
      return Promise.reject(new Error(error.value))
    }

    locating.value = true
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        position => {
          locating.value = false
          resolve({
            longitude: Number(position.coords.longitude.toFixed(6)),
            latitude: Number(position.coords.latitude.toFixed(6)),
            locationAccuracy: Math.round(position.coords.accuracy || 0),
            locationCapturedAt: new Date().toISOString(),
            locationAddress: `经度 ${position.coords.longitude.toFixed(6)}，纬度 ${position.coords.latitude.toFixed(6)}`,
          })
        },
        err => {
          locating.value = false
          error.value = err.message || '定位失败'
          reject(err)
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      )
    })
  }

  return { locating, error, getCurrentPosition }
}
