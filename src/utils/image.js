// Downscales an image to a compact JPEG data URL (used by demo mode so localStorage stays small)
export function fileToCompressedDataUrl(file, maxSize = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', quality))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image')) }
    img.src = url
  })
}

// Labelled placeholder illustration for sample reports
export function sampleImage(label, color = '#0E9AA7') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400"><defs><pattern id="p" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="14" height="28" fill="${color}" opacity=".10"/></pattern></defs><rect width="640" height="400" fill="#EEF3F8"/><rect width="640" height="400" fill="url(#p)"/><text x="320" y="190" text-anchor="middle" font-family="Arial" font-size="26" font-weight="700" fill="#0B1F3A">${label}</text><text x="320" y="226" text-anchor="middle" font-family="Arial" font-size="15" fill="#475569">SAMPLE IMAGE · demonstration data</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
