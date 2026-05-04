const IT_KEYWORDS = [
  'laptop', 'monitor', 'cable', 'keyboard', 'mouse', 'charger', 'adapter',
  'hub', 'webcam', 'headset', 'display', 'drive', 'usb', 'hdmi', 'ethernet',
  'router', 'switch', 'printer', 'scanner',
]

export function classifyRouting(productName: string): 'MKSP' | 'IT' {
  const lower = productName.toLowerCase()
  return IT_KEYWORDS.some((kw) => lower.includes(kw)) ? 'IT' : 'MKSP'
}
