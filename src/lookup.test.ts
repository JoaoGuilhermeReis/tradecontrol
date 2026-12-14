import { expect, test } from 'vitest'
import { validEan } from './services/lookup'
test('dígito verificador', () => {
  expect(validEan('7891000100103')).toBe(true)
  expect(validEan('7891000100104')).toBe(false)
  expect(validEan('96385074')).toBe(true)
})
