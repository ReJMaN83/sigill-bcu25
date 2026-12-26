// Lint rules: the recommended rules for TypeScript.
import tseslint from 'typescript-eslint'

export default tseslint.config({ ignores: ['dist'] }, tseslint.configs.recommended)
