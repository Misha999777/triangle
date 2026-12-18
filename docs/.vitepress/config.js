import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

export default withMermaid(defineConfig({
  title: 'Triangle',
  description: 'Self-balancing reaction wheel robot project powered by the Raspberry Pi Pico 2',
  outDir: 'dist',
  cleanUrls: true,
  head: [['link', { rel: 'icon', href: '/icon.svg' }]],
  vite: { optimizeDeps: { include: ['mermaid'] } },

  themeConfig: {
    sidebar: [
      {
        text: 'Hardware',
        items: [
          { text: 'Overview', link: '/hardware/' },
          { text: 'Bill of Materials', link: '/hardware/bom' },
          { text: '3D Models', link: '/hardware/models' },
        ],
      },
      {
        text: 'Software',
        items: [
          { text: 'Architecture', link: '/software/architecture' },
          { text: 'Building & Flashing', link: '/software/building' },
          { text: 'Calibration', link: '/software/calibration' },
        ],
      },
    ],
    outline: [2, 3],
    search: { provider: 'local' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/Misha999777/triangle' }],
  },
}))
