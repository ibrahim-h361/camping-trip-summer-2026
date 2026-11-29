import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Radix Themes, trimmed to the colour scales this site uses (Radix's documented
// alternative to styles.css). Add a scale here before using a new `color` prop value.
import '@radix-ui/themes/tokens/base.css'
import '@radix-ui/themes/tokens/colors/jade.css'
import '@radix-ui/themes/tokens/colors/sage.css'
import '@radix-ui/themes/tokens/colors/gray.css'
import '@radix-ui/themes/tokens/colors/grass.css'
import '@radix-ui/themes/tokens/colors/amber.css'
import '@radix-ui/themes/tokens/colors/red.css'
import '@radix-ui/themes/tokens/colors/blue.css'
import '@radix-ui/themes/tokens/colors/teal.css'
import '@radix-ui/themes/tokens/colors/orange.css'
import '@radix-ui/themes/components.css'
import '@radix-ui/themes/utilities.css'
import './styles.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
