import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Safari 15 is the newest browser an iPad Air 2 can run.
  build: { target: ['es2020', 'safari15'] },
})
