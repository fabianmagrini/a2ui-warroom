import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@warroom/contracts': new URL('./packages/contracts/src/index.ts', import.meta.url).pathname,
      '@warroom/scenario': new URL('./packages/scenario/src/index.ts', import.meta.url).pathname,
      '@warroom/observability': new URL('./packages/observability/src/index.ts', import.meta.url)
        .pathname,
      '@warroom/a2ui-catalog': new URL('./packages/a2ui-catalog/src/index.ts', import.meta.url)
        .pathname,
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    testTimeout: 10_000,
  },
})
