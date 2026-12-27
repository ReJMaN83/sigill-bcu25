// Lint rules. The underscore keeps Vercel from treating this file as an endpoint.
import tseslint from 'typescript-eslint'

export default tseslint.config(tseslint.configs.recommended)
